import { FC } from "react";
import type { KeyboardEvent } from "react";
import { columnBoundaries } from "../../../utils";
import { ColumnResize } from "../hooks/useColumnResize";

const KEY_STEP = 0.01;
const KEY_DELTA: Record<string, number> = {
  ArrowLeft: -KEY_STEP,
  ArrowRight: KEY_STEP,
};

const percent = (share: number) => Math.round(share * 100);

/**
 * @generated
 * One grab strip over each interior column bar. Siblings of the table rather
 * than children of a cell, so a bar spans every row and a press on it never
 * reaches a td's "open this cell" click. Edit-mode chrome only: TableBlock
 * doesn't render this in view mode or the print twin.
 *
 * Double-click evens the columns out. It stops there, because the same
 * gesture on the block opens Editable's menu; a right-click is left to bubble
 * so the menu is still reachable from a bar.
 */
export const ColumnBars: FC<{ resize: ColumnResize }> = ({ resize }) => {
  const onKeyDown = (index: number) => (e: KeyboardEvent) => {
    const delta = KEY_DELTA[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    resize.nudge(index, delta);
  };

  return (
    <>
      {columnBoundaries(resize.widths).map((boundary, index) => (
        <div
          key={index}
          className={
            resize.dragging === index
              ? "table-block__bar is-dragging"
              : "table-block__bar"
          }
          style={{ left: `${boundary * 100}%` }}
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize column ${index + 1}`}
          aria-valuenow={percent(boundary)}
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          title="Drag to resize · double-click to even out"
          onPointerDown={(e) => resize.begin(index, e)}
          onPointerMove={resize.move}
          onPointerUp={resize.end}
          onPointerCancel={resize.abort}
          onKeyDown={onKeyDown(index)}
          onDoubleClick={(e) => {
            e.stopPropagation();
            resize.reset();
          }}
        />
      ))}
    </>
  );
};
