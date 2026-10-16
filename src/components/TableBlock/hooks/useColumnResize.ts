import { useContext, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../../../store/Document";
import { Table, TableColumnWidths, tableColumns } from "../../../types";
import { moveColumnBoundary, resolveColumnWidths } from "../../../utils";

type DragOrigin = {
  index: number;
  startX: number;
  /** Rendered table width in viewport px at grab time. */
  tableWidth: number;
  widths: TableColumnWidths;
};

export type ColumnResize = {
  frameRef: RefObject<HTMLDivElement>;
  /** What to render: the drag preview while one is live, else the document. */
  widths: TableColumnWidths;
  /** Index of the bar being dragged, for the handle's pressed state. */
  dragging: number | null;
  begin: (index: number, e: ReactPointerEvent<HTMLElement>) => void;
  move: (e: ReactPointerEvent<HTMLElement>) => void;
  end: () => void;
  abort: () => void;
  /** Keyboard: one committed step per press. */
  nudge: (index: number, delta: number) => void;
  /** Back to equal columns. */
  reset: () => void;
};

/**
 * @generated
 * Dragging a column bar. The preview is local state, like AbsoluteBlock's
 * drag: a dispatch per pointermove would re-render the whole zine and burn an
 * undo step per pixel. Pointer-up commits one UPDATE_COMPONENT, and a drag
 * that ends where it began commits nothing.
 *
 * The delta is pointer px over the table's rendered px. Both are in viewport
 * space, so the view zoom cancels out and no unit conversion is needed.
 */
export const useColumnResize = (
  pageId: string | undefined,
  component: Table,
): ColumnResize => {
  const dispatch = useContext(DocumentDispatchContext);
  const frameRef = useRef<HTMLDivElement>(null);
  const origin = useRef<DragOrigin | null>(null);
  const [preview, setPreview] = useState<TableColumnWidths | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  const stored = resolveColumnWidths(
    component.columnWidths,
    tableColumns(component.cells),
  );

  const commit = (columnWidths: TableColumnWidths | undefined) => {
    if (pageId === undefined) return;
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: { pageId, componentId: component.id, changes: { columnWidths } },
    });
  };

  const abort = () => {
    origin.current = null;
    setPreview(null);
    setDragging(null);
  };

  return {
    frameRef,
    // A menu resize mid-drag can't happen, but a stale preview must never
    // outlive the grid it was measured against.
    widths: preview?.length === stored.length ? preview : stored,
    dragging,
    begin: (index, e) => {
      // Primary button only: a right-click is the block menu's.
      if (e.button !== 0) return;
      const tableWidth = frameRef.current?.getBoundingClientRect().width;
      if (!tableWidth) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      origin.current = { index, startX: e.clientX, tableWidth, widths: stored };
      setDragging(index);
    },
    move: (e) => {
      const from = origin.current;
      if (!from) return;
      setPreview(
        moveColumnBoundary(
          from.widths,
          from.index,
          (e.clientX - from.startX) / from.tableWidth,
        ),
      );
    },
    end: () => {
      const from = origin.current;
      const moved =
        from && preview && preview[from.index] !== from.widths[from.index];
      if (moved) commit(preview);
      abort();
    },
    abort,
    nudge: (index, delta) => {
      const next = moveColumnBoundary(stored, index, delta);
      if (next[index] !== stored[index]) commit(next);
    },
    reset: () => {
      if (component.columnWidths !== undefined) commit(undefined);
    },
  };
};
