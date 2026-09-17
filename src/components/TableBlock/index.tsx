import { CSSProperties, FC } from "react";
import {
  DEFAULT_TABLE_CELL_PADDING,
  DEFAULT_TABLE_FONT_SIZE,
  fontStack,
  Table,
} from "../../types";
import { INK } from "../../theme";
import { TableCell } from "./components/TableCell";
import { useCellEditing } from "./hooks/useCellEditing";

/**
 * @generated
 * The Table leaf. Typography and borders go out as custom properties, like
 * the divider's padding, so `_page.scss` owns the layout and the leaf owns
 * only the author's numbers. Plain table, not MUI — document content, not
 * chrome. `pageId` is only passed by Block: it's what lets a cell save, and
 * without it (print, or any out-of-flow caller) the table is inert.
 */
export const TableBlock: FC<{ component: Table; pageId?: string }> = ({
  component,
  pageId,
}) => {
  const {
    cells,
    font,
    fontSize = DEFAULT_TABLE_FONT_SIZE,
    color = INK,
    borderColor = INK,
    cellPadding = DEFAULT_TABLE_CELL_PADDING,
  } = component;
  const editing = useCellEditing(pageId, component);

  return (
    <table
      className="table"
      style={
        {
          "--table-font": fontStack(font),
          "--table-font-size": `${fontSize}px`,
          "--table-color": color,
          "--table-border": borderColor,
          "--table-padding": `${cellPadding}px`,
        } as CSSProperties
      }
    >
      <tbody>
        {/* Index keys: cells are positional and carry no id. */}
        {cells.map((row, r) => (
          <tr key={r}>
            {row.map((text, c) => (
              <TableCell
                key={c}
                address={{ row: r, column: c }}
                text={text}
                editing={editing}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
