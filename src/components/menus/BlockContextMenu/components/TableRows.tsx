import { FC } from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import { ChevronRight, FormatColorFill, TextFields } from "@mui/icons-material";
import {
  DEFAULT_TABLE_CELL_PADDING,
  Font,
  MAX_TABLE_CELL_PADDING,
  MAX_TABLE_COLUMNS,
  MAX_TABLE_ROWS,
  MIN_TABLE_CELL_PADDING,
  MIN_TABLE_COLUMNS,
  MIN_TABLE_ROWS,
  Table,
  fontLabel,
  tableColumns,
  tableRows,
} from "../../../../types";
import { resizeCells, resizeColumnWidths } from "../../../../utils";
import { CountInput } from "../../CountInput";
import { FontSizeInput } from "../../FontSizeInput";
import { PxInput } from "../../PxInput";
import { ColorChip } from "./ColorChip";
import { ControlRow } from "./ControlRow";

/**
 * @generated — The grid's shape and its typography. Rows and columns are
 * committed as a whole new `cells` array: the shape is the array's, so a
 * resize is the one write that pads or truncates.
 */
export const TableRows: FC<{
  table: Table;
  update: (changes: Partial<Table>) => void;
  onOpenFont: (anchor: HTMLElement) => void;
  onOpenColor: (anchor: HTMLElement) => void;
}> = ({ table, update, onOpenFont, onOpenColor }) => {
  const { cells } = table;
  const rows = tableRows(cells);
  const columns = tableColumns(cells);
  return (
    <>
      <ControlRow label="Rows">
        <CountInput
          value={rows}
          min={MIN_TABLE_ROWS}
          max={MAX_TABLE_ROWS}
          label="Rows"
          onCommit={(next) => update({ cells: resizeCells(cells, next, columns) })}
        />
      </ControlRow>
      <ControlRow label="Columns">
        <CountInput
          value={columns}
          min={MIN_TABLE_COLUMNS}
          max={MAX_TABLE_COLUMNS}
          label="Columns"
          onCommit={(next) =>
            update({
              cells: resizeCells(cells, rows, next),
              columnWidths: resizeColumnWidths(table.columnWidths, next),
            })
          }
        />
      </ControlRow>
      <MenuItem onClick={(e) => onOpenFont(e.currentTarget)}>
        <ListItemIcon>
          <TextFields fontSize="small" />
        </ListItemIcon>
        <ListItemText secondary={fontLabel(table.font ?? Font.Fraunces)}>
          Font
        </ListItemText>
        <ChevronRight fontSize="small" sx={{ ml: 2 }} />
      </MenuItem>
      <ControlRow label="Size">
        <FontSizeInput
          value={table.fontSize}
          onCommit={(fontSize) => update({ fontSize })}
        />
      </ControlRow>
      <MenuItem onClick={(e) => onOpenColor(e.currentTarget)}>
        <ListItemIcon>
          <FormatColorFill fontSize="small" />
        </ListItemIcon>
        <ListItemText>Color</ListItemText>
        <ColorChip color={table.color} />
        <ChevronRight fontSize="small" sx={{ ml: 1 }} />
      </MenuItem>
      <ControlRow label="Cell padding">
        <PxInput
          value={table.cellPadding}
          min={MIN_TABLE_CELL_PADDING}
          max={MAX_TABLE_CELL_PADDING}
          label="Cell padding"
          placeholder={String(DEFAULT_TABLE_CELL_PADDING)}
          onCommit={(cellPadding) => update({ cellPadding })}
        />
      </ControlRow>
      <Divider />
    </>
  );
};
