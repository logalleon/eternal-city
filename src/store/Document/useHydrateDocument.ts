import { Dispatch, useEffect, useState } from "react";
import { DocumentActions, DocumentActionTypes } from "./DocumentReducer";
import { loadBrowserDocument } from "./browserStore";
import { inElectron } from "./fileStore";

/**
 * A plain browser tab keeps its document in IndexedDB, which can only be read
 * asynchronously, so the saved document arrives after the first render.
 * Returns false until that read settles; the provider holds its children back
 * until then, so nothing ever mounts against the blank default — no flash, and
 * FileMenu's dirty baseline is taken from the document that was loaded.
 *
 * It arrives as LOAD_DOCUMENT, which historyReducer treats as a swap: no undo
 * step is left behind.
 *
 * Electron has nothing to wait for — its startup document is read
 * synchronously by the reducer's initializer, as it always was.
 */
export const useHydrateDocument = (
  dispatch: Dispatch<DocumentActions>,
): boolean => {
  const [hydrated, setHydrated] = useState(inElectron);

  useEffect(() => {
    if (inElectron()) return;
    let current = true;
    void loadBrowserDocument().then((state) => {
      if (!current) return;
      if (state) {
        dispatch({ type: DocumentActionTypes.LOAD_DOCUMENT, payload: state });
      }
      setHydrated(true);
    });
    return () => {
      current = false;
    };
  }, [dispatch]);

  return hydrated;
};
