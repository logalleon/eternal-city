import { useContext, useEffect, useState } from "react";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../../../store/Document";
import { Mode, UserInterfaceContext } from "../../../store/UserInterface";
import { Table, tableColumns, tableRows } from "../../../types";
import { CellAddress, cellAt, setCell, stepCell } from "../../../utils";

export type CellEditing = {
  editable: boolean;
  active: CellAddress | null;
  begin: (address: CellAddress) => void;
  /** Enter / blur. */
  save: (address: CellAddress, text: string) => void;
  /** Escape. */
  cancel: () => void;
  /** Tab / Shift+Tab: save, then open the neighbour. */
  step: (address: CellAddress, text: string, delta: 1 | -1) => void;
};

/**
 * @generated
 * Which cell is open, and how its draft gets back into the document. The
 * open cell is local state, never document state — it's the same transient
 * as a text block's `editing`, but there is no reason for it to round-trip
 * through the reducer. Each saved cell is one UPDATE_COMPONENT, so one undo
 * step, and an unchanged draft dispatches nothing.
 *
 * `editable` is false under the print twin (seeded ViewingMode) and for any
 * caller that passes no `pageId`, so those render an inert table.
 */
export const useCellEditing = (
  pageId: string | undefined,
  component: Table,
): CellEditing => {
  const { mode } = useContext(UserInterfaceContext);
  const dispatch = useContext(DocumentDispatchContext);
  const [active, setActive] = useState<CellAddress | null>(null);
  const editable = mode === Mode.EditingMode && pageId !== undefined;

  // Leaving edit mode drops the session; a stale open cell would otherwise
  // reappear on the way back.
  useEffect(() => {
    if (!editable) setActive(null);
  }, [editable]);

  // A menu resize can shrink the grid under an open cell.
  const { cells } = component;
  const inBounds =
    active !== null &&
    active.row < tableRows(cells) &&
    active.column < tableColumns(cells);

  const commit = (address: CellAddress, text: string) => {
    if (pageId === undefined || text === cellAt(cells, address)) return;
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: {
        pageId,
        componentId: component.id,
        changes: { cells: setCell(cells, address, text) },
      },
    });
  };

  return {
    editable,
    active: inBounds ? active : null,
    begin: (address) => {
      if (editable) setActive(address);
    },
    save: (address, text) => {
      commit(address, text);
      setActive(null);
    },
    cancel: () => setActive(null),
    step: (address, text, delta) => {
      commit(address, text);
      setActive(stepCell(cells, address, delta));
    },
  };
};
