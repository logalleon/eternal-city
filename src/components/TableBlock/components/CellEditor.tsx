import { FC, useRef, useState } from "react";
import type { KeyboardEvent, SyntheticEvent } from "react";
import { CellAddress } from "../../../utils";

const stop = (e: SyntheticEvent) => e.stopPropagation();

/**
 * @generated
 * The editor one cell swaps to while open: a bare textarea over an invisible
 * mirror of the draft, both in the same grid cell, so the mirror sets the
 * height and the cell edits on exactly the lines it prints on — the same
 * rule InlineTextField follows for a whole block. Plain elements, not MUI:
 * this is document content.
 *
 * Every keyboard exit marks `closedByKey` before it fires, and blur checks
 * it: after Tab moves the open cell this textarea unmounts, and a blur fired
 * on removal would otherwise re-save a stale draft and close the next cell.
 *
 * Pointer events stop here. A double-click inside the field is a word
 * selection, not Editable's "open the block menu"; a right-click is the
 * native textarea menu. The table's own menu is reached by right-clicking a
 * cell that isn't open.
 */
export const CellEditor: FC<{
  address: CellAddress;
  initial: string;
  onSave: (address: CellAddress, text: string) => void;
  onCancel: () => void;
  onStep: (address: CellAddress, text: string, delta: 1 | -1) => void;
}> = ({ address, initial, onSave, onCancel, onStep }) => {
  const [draft, setDraft] = useState(initial);
  const closedByKey = useRef(false);

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      closedByKey.current = true;
      onSave(address, draft);
    } else if (e.key === "Escape") {
      closedByKey.current = true;
      onCancel();
    } else if (e.key === "Tab") {
      e.preventDefault();
      closedByKey.current = true;
      onStep(address, draft, e.shiftKey ? -1 : 1);
    }
  };

  const onBlur = () => {
    if (!closedByKey.current) onSave(address, draft);
  };

  return (
    <>
      {/* Trailing space so a trailing newline still opens a line. */}
      <span className="table__mirror" aria-hidden>
        {draft + " "}
      </span>
      <textarea
        className="table__editor"
        rows={1}
        autoFocus
        value={draft}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        onClick={stop}
        onDoubleClick={stop}
        onContextMenu={stop}
      />
    </>
  );
};
