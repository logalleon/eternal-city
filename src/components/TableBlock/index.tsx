import { CSSProperties, FC } from "react";
import {
  DEFAULT_TABLE_CELL_PADDING,
  DEFAULT_TABLE_FONT_SIZE,
  fontStack,
  Table,
} from "../../types";
import { INK } from "../../theme";
import { ColumnBars } from "./components/ColumnBars";
import { TableCell } from "./components/TableCell";
import { useCellEditing } from "./hooks/useCellEditing";
import { useColumnResize } from "./hooks/useColumnResize";

/**
 * @generated
 * The Table leaf. Typography and borders go out as custom properties, like
 * the divider's padding, so `_page.scss` owns the layout and the leaf owns
 * only the author's numbers. Plain table, not MUI — document content, not
 * chrome. `pageId` is only passed by Block: it's what lets a cell save, and
 * without it (print, or any out-of-flow caller) the table is inert.
 *
 * Column widths are shares of the table, written to a colgroup — under
 * `table-layout: fixed` that alone sets the columns, in print as on screen.
 * The wrapping div exists for the drag bars: a table can't position children
 * of its own, and the bars must not live inside a cell.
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
  const resize = useColumnResize(pageId, component);

  return (
    <div className="table-block" ref={resize.frameRef}>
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
        <colgroup>
          {resize.widths.map((width, c) => (
            <col key={c} style={{ width: `${width * 100}%` }} />
          ))}
        </colgroup>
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
      {editing.editable && <ColumnBars resize={resize} />}
    </div>
  );
};
