import { useCallback, useContext, useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Snackbar from "@mui/material/Snackbar";
import { FolderOpen, Save, SaveAs } from "@mui/icons-material";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
  FileOutcome,
  HistoryActionTypes,
  SaveFailure,
  inElectron,
  openFile,
  saveFile,
  saveFileAs,
  serializeDocument,
} from "../../../../store/Document";

/**
 * File-level commands: Open, Save, Save As. Under the Electron shell these are
 * real filesystem operations behind native dialogs; in a plain browser tab the
 * same buttons degrade to a file picker, a download, and localStorage. Only
 * DocumentState crosses this boundary — the file path and dirty flag are
 * session concerns, not part of the artifact, so they live here.
 */

const FAILURE_MESSAGE: Record<SaveFailure, string> = {
  full: "Out of space — this browser can hold only a couple of MB of images",
  unavailable: "Couldn't save in this browser",
};

/** File-menu failures say where they came from; anything else says what went wrong. */
const failureMessage = (reason: string): string =>
  reason in FAILURE_MESSAGE
    ? FAILURE_MESSAGE[reason as SaveFailure]
    : `Couldn't complete: ${reason}`;

const displayName = (path: string | null): string =>
  path?.split(/[\\/]/).pop() ?? "Untitled.candlelight.json";

const fileName = (path: string | null): string =>
  path ? displayName(path) : "Untitled";

/**
 * While a text editor is open, ⌘Z belongs to its draft — the local state in
 * Editable that has not reached the document yet. Undoing the document under
 * an open editor would leave a stale draft waiting to overwrite it.
 */
const editingFieldFocused = (): boolean => {
  const element = document.activeElement;
  return (
    element instanceof HTMLElement &&
    (element.tagName === "INPUT" ||
      element.tagName === "TEXTAREA" ||
      element.isContentEditable)
  );
};

/**
 * The print twin is off-screen but laid out, so its fonts and images are
 * warm; still, never hand a cold document to the print pipeline.
 */
const waitForPrintAssets = async () => {
  await document.fonts?.ready;
  const images = Array.from(
    document.querySelectorAll<HTMLImageElement>(".print-root img"),
  );
  await Promise.all(images.map((image) => image.decode().catch(() => undefined)));
};

export const FileMenu = () => {
  const documentState = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);

  // Dirty is a comparison, not a flag: the current serialization against the
  // bytes last known to be saved. No dispatch can forget to mark it, and an
  // untouched document starts clean.
  const [filePath, setFilePath] = useState<string | null>(null);
  const [savedContents, setSavedContents] = useState(() =>
    serializeDocument(documentState),
  );
  const dirty = serializeDocument(documentState) !== savedContents;

  const [message, setMessage] = useState<string | null>(null);
  // Set when closing the window or opening another document would discard
  // unsaved work; the dialog resolves it.
  const [guard, setGuard] = useState<"close" | "open" | null>(null);
  const [exportAnchor, setExportAnchor] = useState<HTMLElement | null>(null);

  const exportPdf = async () => {
    setExportAnchor(null);
    await waitForPrintAssets();
    const bridge = window.candlelight;
    if (!bridge) {
      // Browser tab: the same print stylesheet does the work, and the user
      // picks "Save as PDF" from the dialog the browser shows.
      window.print();
      return;
    }
    const result = await bridge.exportPdf();
    if (result === null) return;
    if ("error" in result) setMessage(failureMessage(result.error));
    else setMessage(`Exported to ${displayName(result.path)}`);
  };

  const report = (outcome: FileOutcome) => {
    if (outcome.outcome === "failed") setMessage(failureMessage(outcome.reason));
    return outcome;
  };

  const save = useCallback(async () => {
    const outcome = report(await saveFile(filePath, documentState));
    if (outcome.outcome === "saved") {
      setFilePath(outcome.path);
      setSavedContents(serializeDocument(documentState));
      setMessage("Saved");
    }
    return outcome;
  }, [filePath, documentState]);

  const saveAs = useCallback(async () => {
    const outcome = report(await saveFileAs(documentState));
    if (outcome.outcome === "saved") {
      setFilePath(outcome.path);
      setSavedContents(serializeDocument(documentState));
      setMessage(
        outcome.path ? `Saved to ${displayName(outcome.path)}` : "Downloaded",
      );
    }
    return outcome;
  }, [documentState]);

  const open = useCallback(async () => {
    const outcome = report(await openFile());
    if (outcome.outcome === "opened") {
      dispatch({
        type: DocumentActionTypes.LOAD_DOCUMENT,
        payload: outcome.state,
      });
      setFilePath(outcome.path);
      setSavedContents(serializeDocument(outcome.state));
    }
    return outcome;
  }, [dispatch]);

  const requestOpen = useCallback(() => {
    if (serializeDocument(documentState) !== savedContents) setGuard("open");
    else void open();
  }, [documentState, savedContents, open]);

  // The native File/Edit menus (⌘O/⌘S/⇧⌘S/⌘Z/⇧⌘Z) route through the bridge
  // to the same handlers the toolbar buttons use.
  useEffect(() => {
    const bridge = window.candlelight;
    if (!bridge) return;
    return bridge.onMenuAction((action) => {
      if (action === "open") requestOpen();
      if (action === "save") void save();
      if (action === "save-as") void saveAs();
      // The menu accelerator fires even inside an open editor, and the key
      // never reaches the page, so the draft's native undo is invoked by hand.
      if (action === "undo" || action === "redo") {
        if (editingFieldFocused()) document.execCommand(action);
        else
          dispatch({
            type:
              action === "undo"
                ? HistoryActionTypes.UNDO
                : HistoryActionTypes.REDO,
          });
      }
    });
  }, [requestOpen, save, saveAs, dispatch]);

  // In a plain browser tab there is no native menu, so the document-level
  // shortcut is a plain keydown. Inside an open editor it defers: no
  // preventDefault, so the browser's own undo of the draft still runs.
  useEffect(() => {
    if (inElectron()) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "z") return;
      if (!(event.metaKey || event.ctrlKey)) return;
      if (editingFieldFocused()) return;
      event.preventDefault();
      dispatch({
        type: event.shiftKey
          ? HistoryActionTypes.REDO
          : HistoryActionTypes.UNDO,
      });
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dispatch]);

  // The main process bounces the window close here, because only this
  // component knows whether there is anything to lose.
  useEffect(() => {
    const bridge = window.candlelight;
    if (!bridge) return;
    return bridge.onCloseRequested(() => {
      if (serializeDocument(documentState) !== savedContents) setGuard("close");
      else bridge.closeApp();
    });
  }, [documentState, savedContents]);

  // The shell's title bar: dirty dot, file name, app name. Browser tabs keep
  // the page title from index.html.
  useEffect(() => {
    if (!inElectron()) return;
    document.title = `${dirty ? "• " : ""}${fileName(filePath)} — candlelight`;
  }, [filePath, dirty]);

  const settleGuard = async (saveFirst: boolean) => {
    const action = guard;
    setGuard(null);
    if (saveFirst) {
      const outcome = await save();
      // A cancelled Save As or a failed write must not silently discard work.
      if (outcome.outcome !== "saved") return;
    }
    if (action === "close") window.candlelight?.closeApp();
    if (action === "open") void open();
  };

  return (
    <>
      <IconButton
        size="small"
        aria-label="open document"
        title="Open…"
        onClick={requestOpen}
      >
        <FolderOpen fontSize="small" />
      </IconButton>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Save />}
        onClick={() => void save()}
      >
        Save
      </Button>
      <IconButton
        size="small"
        aria-label="save as"
        title="Save As…"
        onClick={() => void saveAs()}
      >
        <SaveAs fontSize="small" />
      </IconButton>
      <Button
        variant="outlined"
        size="small"
        aria-label="export to"
        onClick={(event) => setExportAnchor(event.currentTarget)}
      >
        Export to
      </Button>
      <Menu
        anchorEl={exportAnchor}
        open={exportAnchor !== null}
        onClose={() => setExportAnchor(null)}
      >
        <MenuItem onClick={() => void exportPdf()}>PDF…</MenuItem>
      </Menu>
      <Snackbar
        open={message !== null}
        autoHideDuration={2000}
        message={message}
        onClose={() => setMessage(null)}
      />
      <Dialog open={guard !== null} onClose={() => setGuard(null)}>
        <DialogContent>
          <DialogContentText>
            {guard === "close"
              ? "Save changes before closing?"
              : "Save changes before opening another document?"}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => void settleGuard(true)}>Save</Button>
          <Button color="warning" onClick={() => void settleGuard(false)}>
            Discard
          </Button>
          <Button onClick={() => setGuard(null)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};