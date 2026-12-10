import { useContext, useEffect } from "react";
import {
  DocumentDispatchContext,
  HistoryActionTypes,
  inElectron,
} from "../../../../../../store/Document";
import { editingFieldFocused } from "../fileMenuUtils";

/**
 * In a plain browser tab there is no native menu, so the document-level undo
 * shortcut is a plain keydown. Inside an open editor it defers: no
 * preventDefault, so the browser's own undo of the draft still runs.
 */
export const useUndoShortcut = () => {
  const dispatch = useContext(DocumentDispatchContext);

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
};
