import { useCallback, useContext, useState } from "react";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import { FolderOpen, NoteAdd, Save, SaveAs } from "@mui/icons-material";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
  FileOutcome,
  createDocumentState,
  openFile,
  saveFile,
  saveFileAs,
  serializeDocument,
} from "../../../../../store/Document";
import { ExportMenu } from "./components/ExportMenu";
import {
  GuardedAction,
  UnsavedChangesDialog,
} from "./components/UnsavedChangesDialog";
import { useCloseGuard } from "./hooks/useCloseGuard";
import { useNativeMenuActions } from "./hooks/useNativeMenuActions";
import { useUndoShortcut } from "./hooks/useUndoShortcut";
import { useWindowTitle } from "./hooks/useWindowTitle";
import { displayName, failureMessage } from "./fileMenuUtils";

/**
 * File-level commands: New, Open, Save, Save As, Export. Under the Electron shell
 * these are real filesystem operations behind native dialogs; in a plain
 * browser tab the same buttons degrade to a file picker, a download, and
 * browser storage. Only DocumentState crosses this boundary — the file path and
 * dirty flag are session concerns, not part of the artifact, so they live here.
 */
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
  const [guard, setGuard] = useState<GuardedAction | null>(null);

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

  // @generated — A fresh document is a swap like Open: no path, clean, and
  // (via LOAD_DOCUMENT) no undo history to walk back into the old one.
  const startNew = useCallback(() => {
    const state = createDocumentState();
    dispatch({ type: DocumentActionTypes.LOAD_DOCUMENT, payload: state });
    setFilePath(null);
    setSavedContents(serializeDocument(state));
  }, [dispatch]);

  const requestOpen = useCallback(() => {
    if (dirty) setGuard("open");
    else void open();
  }, [dirty, open]);

  const requestNew = useCallback(() => {
    if (dirty) setGuard("new");
    else startNew();
  }, [dirty, startNew]);

  const requestClose = useCallback(() => setGuard("close"), []);

  useNativeMenuActions({ create: requestNew, open: requestOpen, save, saveAs });
  useUndoShortcut();
  useCloseGuard(dirty, requestClose);
  useWindowTitle(filePath, dirty);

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
    if (action === "new") startNew();
  };

  return (
    <>
      <IconButton
        size="small"
        aria-label="new document"
        title="New"
        onClick={requestNew}
      >
        <NoteAdd fontSize="small" />
      </IconButton>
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
      <ExportMenu onMessage={setMessage} />
      <Snackbar
        open={message !== null}
        autoHideDuration={2000}
        message={message}
        onClose={() => setMessage(null)}
      />
      <UnsavedChangesDialog
        action={guard}
        onSave={() => void settleGuard(true)}
        onDiscard={() => void settleGuard(false)}
        onCancel={() => setGuard(null)}
      />
    </>
  );
};
