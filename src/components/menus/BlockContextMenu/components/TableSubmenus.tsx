import { FC } from "react";
import Divider from "@mui/material/Divider";
import Menu from "@mui/material/Menu";
import { BlockColor, Table } from "../../../../types";
import { ColorOptions } from "../../ColorOptions";
import { nested } from "./nested";

/**
 * @generated — Text ink and border color in one popover, like the text
 * block's ink and highlighter: they're chosen against each other.
 */
export const TableColorSubmenu: FC<{
  anchor: HTMLElement | null;
  table: Table;
  onChange: (changes: Partial<Pick<Table, "color" | "borderColor">>) => void;
  onClose: () => void;
}> = ({ anchor, table, onChange, onClose }) => (
  <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={onClose} {...nested}>
    <ColorOptions
      label="Text"
      clearLabel="Default"
      value={table.color}
      onSelect={(color: BlockColor | undefined) => onChange({ color })}
    />
    <Divider />
    <ColorOptions
      label="Border"
      clearLabel="Default"
      value={table.borderColor}
      onSelect={(borderColor: BlockColor | undefined) =>
        onChange({ borderColor })
      }
    />
  </Menu>
);
