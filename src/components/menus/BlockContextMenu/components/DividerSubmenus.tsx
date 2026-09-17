import { FC } from "react";
import Box from "@mui/material/Box";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import {
  BlockColor,
  DEFAULT_DIVIDER_STYLE,
  DIVIDER_STYLE_LABEL,
  Divider,
  DividerStyle,
} from "../../../../types";
import { INK } from "../../../../theme";
import { ColorOptions } from "../../ColorOptions";
import { nested } from "./nested";

/** @generated — One row: a divider has an ink but nothing to highlight. */
export const DividerColorSubmenu: FC<{
  anchor: HTMLElement | null;
  value?: BlockColor;
  onChange: (color: BlockColor | undefined) => void;
  onClose: () => void;
}> = ({ anchor, value, onChange, onClose }) => (
  <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={onClose} {...nested}>
    <ColorOptions
      label="Rule"
      clearLabel="Default"
      value={value}
      onSelect={onChange}
    />
  </Menu>
);

/**
 * @generated — Four border styles, each drawn beside its name in the
 * divider's own color. Solid is stored as "unset", like left alignment, so
 * an untouched divider keeps the shape it was inserted with.
 */
export const DividerStyleSubmenu: FC<{
  anchor: HTMLElement | null;
  component: Divider;
  onSelect: (style: DividerStyle | undefined) => void;
  onClose: () => void;
}> = ({ anchor, component, onSelect, onClose }) => {
  const current = component.style ?? DEFAULT_DIVIDER_STYLE;
  return (
    <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={onClose} {...nested}>
      {Object.values(DividerStyle).map((style) => (
        <MenuItem
          key={style}
          selected={style === current}
          onClick={() =>
            onSelect(style === DEFAULT_DIVIDER_STYLE ? undefined : style)
          }
        >
          <ListItemText sx={{ mr: 2 }}>{DIVIDER_STYLE_LABEL[style]}</ListItemText>
          {/* 3px so a double reads as two lines rather than one. */}
          <Box
            sx={{
              width: 48,
              borderTop: `3px ${style} ${component.color ?? INK}`,
            }}
          />
        </MenuItem>
      ))}
    </Menu>
  );
};
