import { SaveFailure } from "../../../../../store/Document";

const FAILURE_MESSAGE: Record<SaveFailure, string> = {
  full: "Out of space — this browser can hold only a couple of MB of images",
  unavailable: "Couldn't save in this browser",
};

/** File-menu failures say where they came from; anything else says what went wrong. */
export const failureMessage = (reason: string): string =>
  reason in FAILURE_MESSAGE
    ? FAILURE_MESSAGE[reason as SaveFailure]
    : `Couldn't complete: ${reason}`;

export const displayName = (path: string | null): string =>
  path?.split(/[\\/]/).pop() ?? "Untitled.candlelight.json";

export const fileName = (path: string | null): string =>
  path ? displayName(path) : "Untitled";

/**
 * While a text editor is open, ⌘Z belongs to its draft — the local state in
 * Editable that has not reached the document yet. Undoing the document under
 * an open editor would leave a stale draft waiting to overwrite it.
 */
export const editingFieldFocused = (): boolean => {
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
export const waitForPrintAssets = async () => {
  await document.fonts?.ready;
  const images = Array.from(
    document.querySelectorAll<HTMLImageElement>(".print-root img"),
  );
  await Promise.all(images.map((image) => image.decode().catch(() => undefined)));
};
