/**
 * @generated — The renderer's contract with the Electron shell, declared by
 * preload.ts and consumed through `window.candlelight`. Nothing here imports
 * Electron, so the whole app typechecks without the Electron types.
 *
 * Every result is a plain value: a dialog can be cancelled (`null`), a file
 * operation can fail (`error`), and the renderer must be able to tell those
 * apart from a success — silently reporting "saved" on a cancelled dialog
 * would be the one lie this app can't afford.
 */

export type OpenedFile =
  | { path: string; contents: string }
  | { error: string }
  | null;

export type SaveResult = { path: string } | { error: string } | null;

export type MenuAction =
  | "new"
  | "open"
  | "save"
  | "save-as"
  | "undo"
  | "redo";

export type CandlelightBridge = {
  open: () => Promise<OpenedFile>;
  save: (path: string, contents: string) => Promise<SaveResult>;
  saveAs: (contents: string) => Promise<SaveResult>;
  /** Renders the hidden print document to PDF and writes it via a save dialog. */
  exportPdf: () => Promise<SaveResult>;
  /** Answers a close-requested event: the renderer has settled its dirty state. */
  closeApp: () => void;
  /** Subscribes to native File-menu actions; returns an unsubscribe. */
  onMenuAction: (callback: (action: MenuAction) => void) => () => void;
  /** Subscribes to the bounced window-close; returns an unsubscribe. */
  onCloseRequested: (callback: () => void) => () => void;
};

declare global {
  interface Window {
    /**
     * Present only under the Electron shell. The adapter in
     * store/Document/fileStore.ts falls back to browser APIs without it.
     */
    candlelight?: CandlelightBridge;
  }
}