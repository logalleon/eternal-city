import { useContext, useEffect } from "react";
import {
  DocumentDispatchContext,
  HistoryActionTypes,
} from "../../../../../../store/Document";
import { editingFieldFocused } from "../fileMenuUtils";

/**
 * The native File/Edit menus (⌘N/⌘O/⌘S/⇧⌘S/⌘Z/⇧⌘Z) route through the bridge to
 * the same handlers the toolbar buttons use. No-op outside Electron.
 */
export const useNativeMenuActions = (handlers: {
  create: () => void;
  open: () => void;
  save: () => void;
  saveAs: () => void;
}) => {
  const dispatch = useContext(DocumentDispatchContext);
  const { create, open, save, saveAs } = handlers;

  useEffect(() => {
    const bridge = window.candlelight;
    if (!bridge) return;
    return bridge.onMenuAction((action) => {
      if (action === "new") create();
      if (action === "open") open();
      if (action === "save") save();
      if (action === "save-as") saveAs();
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
  }, [create, open, save, saveAs, dispatch]);
};
