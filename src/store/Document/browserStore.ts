import { DocumentState } from "./DocumentReducer";
import { readRecord, writeRecord } from "./documentDatabase";
import {
  isQuotaError,
  loadDocument,
  parse,
  SaveFailure,
  saveDocument,
  serializeDocument,
  STORAGE_KEY,
} from "./documentStorage";

/**
 * Where a plain browser tab keeps its one document: IndexedDB, with the old
 * localStorage key as the fallback when IndexedDB is missing or broken (some
 * private-browsing modes).
 *
 * One rule keeps the two from disagreeing: a save that lands in IndexedDB
 * removes the localStorage copy. So a localStorage copy, when there is one,
 * is never older than the IndexedDB record — it is either a save from before
 * IndexedDB was used, or a fallback save made while IndexedDB was failing —
 * and loading can prefer it without comparing anything.
 */

const forgetLocalCopy = () => {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage is blocked outright, so there is no copy to forget.
  }
};

export const saveBrowserDocument = async (
  state: DocumentState,
): Promise<SaveFailure | null> => {
  try {
    await writeRecord(serializeDocument(state));
  } catch (error) {
    // Still worth trying the small store: a short zine fits, and the author
    // keeps the ability to save. If that fails too, say why IndexedDB did.
    const failure = saveDocument(state);
    return failure && isQuotaError(error) ? "full" : failure;
  }
  forgetLocalCopy();
  return null;
};

export const loadBrowserDocument = async (): Promise<DocumentState | null> => {
  const local = loadDocument();
  if (local) {
    // Move it across, and only drop the original once the copy has committed.
    // A failure here costs nothing: the next load finds it and tries again.
    try {
      await writeRecord(serializeDocument(local));
      forgetLocalCopy();
    } catch {
      // IndexedDB is not usable; localStorage stays the home.
    }
    return local;
  }
  try {
    const raw = await readRecord();
    return typeof raw === "string" ? parse(raw) : null;
  } catch {
    return null;
  }
};
