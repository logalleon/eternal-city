import { FC } from "react";
import Divider from "@mui/material/Divider";
import Menu from "@mui/material/Menu";
import { BlockColor, BlockFont, TextComponent } from "../../../../types";
import { ColorOptions } from "../../ColorOptions";
import { FontOptions } from "../../FontOptions";
import { nested } from "./nested";

export const FontSubmenu: FC<{
  anchor: HTMLElement | null;
  current: BlockFont;
  onSelect: (font: BlockFont) => void;
  onClose: () => void;
}> = ({ anchor, current, onSelect, onClose }) => (
  <Menu
    anchorEl={anchor}
    open={Boolean(anchor)}
    onClose={onClose}
    {...nested}
    slotProps={{ paper: { sx: { maxHeight: 360 } } }}
  >
    <FontOptions current={current} onSelect={onSelect} />
  </Menu>
);

/**
 * @generated — Both rows live in one popover: ink and highlighter are chosen
 * against each other — yellow marker under white ink is unreadable, and you
 * want to see that as you pick.
 */
export const ColorSubmenu: FC<{
  anchor: HTMLElement | null;
  component: TextComponent;
  onChange: (
    changes: Partial<Pick<TextComponent, "color" | "highlight">>
  ) => void;
  onClose: () => void;
}> = ({ anchor, component, onChange, onClose }) => (
  <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={onClose} {...nested}>
    <ColorOptions
      label="Text"
      clearLabel="Default"
      value={component.color}
      onSelect={(color: BlockColor | undefined) => onChange({ color })}
    />
    <Divider />
    <ColorOptions
      label="Highlight"
      clearLabel="None"
      value={component.highlight}
      onSelect={(highlight: BlockColor | undefined) => onChange({ highlight })}
    />
  </Menu>
);
