import { FC } from "react";
import { CellAddress } from "../../../utils";
import { CellEditing } from "../hooks/useCellEditing";
import { CellEditor } from "./CellEditor";

const isActive = (editing: CellEditing, { row, column }: CellAddress) =>
  editing.active?.row === row && editing.active?.column === column;

/**
 * @generated
 * One cell: its text, or the editor while it's the open one. Clicks are not
 * stopped here — a right-click on a closed cell has to reach Editable to
 * open the block menu.
 */
export const TableCell: FC<{
  address: CellAddress;
  text: string;
  editing: CellEditing;
}> = ({ address, text, editing }) => {
  const active = isActive(editing, address);
  return (
    <td
      className={active ? "is-editing" : undefined}
      onClick={editing.editable ? () => editing.begin(address) : undefined}
    >
      <div className="table__cell">
        {active ? (
          <CellEditor
            address={address}
            initial={text}
            onSave={editing.save}
            onCancel={editing.cancel}
            onStep={editing.step}
          />
        ) : (
          text
        )}
      </div>
    </td>
  );
};
