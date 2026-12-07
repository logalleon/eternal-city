import { DocumentState } from "./DocumentReducer";
import { saveBrowserDocument } from "./browserStore";
import { parse, serializeDocument } from "./documentStorage";

/**
 * @generated — The persistence seam between the app and wherever documents
 * actually live. Under the Electron shell that is real files via the preload
 * bridge; in a plain browser tab it degrades to a file input (Open), a
 * download (Save As), and IndexedDB via browserStore.ts (Save). Nothing else
 * in the renderer knows which one it is talking to.
 */

/** Everything the FileMenu needs to report what happened, truthfully. */
export type FileOutcome =
  | { outcome: "opened"; path: string | null; state: DocumentState }
  | { outcome: "saved"; path: string | null }
  | { outcome: "cancelled" }
  | { outcome: "failed"; reason: string };

export const inElectron = () => window.candlelight !== undefined;

const NOT_A_SAVE = "Not an Eternal City Zine Editor document (or saved by a newer version)";

/** Browser Open: a hidden file input, wrapped in a promise. */
const pickBrowserFile = (): Promise<string | null> =>
  new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    const done = (raw: string | null) => {
      input.remove();
      resolve(raw);
    };
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) return done(null);
      const reader = new FileReader();
      reader.addEventListener("load", () => done(String(reader.result)));
      reader.addEventListener("error", () => done(null));
      reader.readAsText(file);
    });
    document.body.append(input);
    input.click();
    // A cancelled file input fires no event, so the promise simply never
    // settles — harmless, since nothing hangs on it either way.
  });

/** Browser Save As: a download. */
const downloadBrowserFile = (contents: string) => {
  const url = URL.createObjectURL(
    new Blob([contents], { type: "application/json" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "Untitled.ecze.json";
  anchor.click();
  URL.revokeObjectURL(url);
};

export const openFile = async (): Promise<FileOutcome> => {
  const bridge = window.candlelight;
  if (bridge) {
    const opened = await bridge.open();
    if (opened === null) return { outcome: "cancelled" };
    if ("error" in opened) return { outcome: "failed", reason: opened.error };
    const state = parse(opened.contents);
    return state
      ? { outcome: "opened", path: opened.path, state }
      : { outcome: "failed", reason: NOT_A_SAVE };
  }
  const raw = await pickBrowserFile();
  if (raw === null) return { outcome: "cancelled" };
  const state = parse(raw);
  return state
    ? { outcome: "opened", path: null, state }
    : { outcome: "failed", reason: NOT_A_SAVE };
};

export const saveFile = async (
  path: string | null,
  state: DocumentState,
): Promise<FileOutcome> => {
  const bridge = window.candlelight;
  if (!bridge) {
    // Plain browser tab: Save keeps meaning what it always meant — the next
    // reload of that tab picks the document back up, now from IndexedDB.
    const failure = await saveBrowserDocument(state);
    return failure
      ? { outcome: "failed", reason: failure }
      : { outcome: "saved", path: null };
  }
  if (path === null) return saveFileAs(state);
  const result = await bridge.save(path, serializeDocument(state));
  if (result === null) return { outcome: "cancelled" };
  return "error" in result
    ? { outcome: "failed", reason: result.error }
    : { outcome: "saved", path };
};

export const saveFileAs = async (
  state: DocumentState,
): Promise<FileOutcome> => {
  const contents = serializeDocument(state);
  const bridge = window.candlelight;
  if (!bridge) {
    downloadBrowserFile(contents);
    return { outcome: "saved", path: null };
  }
  const result = await bridge.saveAs(contents);
  if (result === null) return { outcome: "cancelled" };
  return "error" in result
    ? { outcome: "failed", reason: result.error }
    : { outcome: "saved", path: result.path };
};
