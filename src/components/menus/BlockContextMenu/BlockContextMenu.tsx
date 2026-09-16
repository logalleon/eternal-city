import { FC, useContext, useState } from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import {
  ChevronRight,
  DeleteOutline,
  Edit,
  FormatColorFill,
  OpenWith,
  TextFields,
} from "@mui/icons-material";
import Box from "@mui/material/Box";
import {
  BlockColor,
  BlockFont,
  FlowComponent,
  Font,
  fontLabel,
} from "../../../types";
import { INK } from "../../../theme";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../../../store/Document";
import { ColorOptions } from "../ColorOptions";
import { FontOptions } from "../FontOptions";
import { FontSizeInput } from "../FontSizeInput";

export type MenuPosition = { top: number; left: number };

/**
 * @generated — The block's current ink over its current marker, so the row
 * says what it's set to without spelling out two hex values. An unset value
 * shows the leaf's own default, which is the honest preview: that is what the
 * block is actually drawn in.
 */
const ColorChip: FC<{ color?: BlockColor; highlight?: BlockColor }> = ({
  color,
  highlight,
}) => (
  <Box
    sx={{
      width: 22,
      height: 16,
      border: `1px solid ${INK}`,
      backgroundColor: highlight ?? "transparent",
      display: "grid",
      placeItems: "center",
      fontFamily: "serif",
      fontSize: 12,
      lineHeight: 1,
      color: color ?? INK,
    }}
  >
    A
  </Box>
);

/**
 * @generated — The per-block tools, opened by right-click at the pointer.
 * Replaces the hover toolbar: a one-line block was too small to hover
 * reliably, and the pointer could not leave it to reach the buttons.
 *
 * Every field change reuses UPDATE_COMPONENT. Editing, making absolute and
 * deleting are the caller's — Editable owns the measured element and the
 * draft — so they arrive as callbacks and this file stays about the menu.
 */
export const BlockContextMenu: FC<{
  pageId: string;
  component: FlowComponent;
  position: MenuPosition | null;
  onClose: () => void;
  onEdit: () => void;
  onMakeAbsolute: () => void;
  onRemove: () => void;
}> = ({
  pageId,
  component,
  position,
  onClose,
  onEdit,
  onMakeAbsolute,
  onRemove,
}) => {
  const dispatch = useContext(DocumentDispatchContext);
  const [fontAnchor, setFontAnchor] = useState<null | HTMLElement>(null);
  const [colorAnchor, setColorAnchor] = useState<null | HTMLElement>(null);

  const update = (changes: Partial<FlowComponent>) =>
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: { pageId, componentId: component.id, changes },
    });

  const closeAll = () => {
    setFontAnchor(null);
    setColorAnchor(null);
    onClose();
  };

  const selectFont = (font: BlockFont) => {
    update({ font });
    closeAll();
  };

  // Each item closes the menu itself, so the parent's onClose is only the
  // "clicked away" path.
  const run = (action: () => void) => () => {
    action();
    closeAll();
  };

  const current: BlockFont = component.font ?? Font.Souvenir;

  return (
    <>
      <Menu
        open={position !== null}
        onClose={closeAll}
        anchorReference="anchorPosition"
        anchorPosition={position ?? undefined}
      >
        <MenuItem onClick={run(onEdit)}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit text</ListItemText>
        </MenuItem>
        <MenuItem onClick={(e) => setFontAnchor(e.currentTarget)}>
          <ListItemIcon>
            <TextFields fontSize="small" />
          </ListItemIcon>
          <ListItemText secondary={fontLabel(current)}>Font</ListItemText>
          <ChevronRight fontSize="small" sx={{ ml: 2 }} />
        </MenuItem>
        {/* A control, not a command: it must not close the menu, a
            double-click in the number must not read as "edit this block",
            and the arrow keys are the field's to step, not MenuList's to
            move focus. */}
        <MenuItem
          disableRipple
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          sx={{ cursor: "default", "&:hover": { background: "transparent" } }}
        >
          <ListItemText sx={{ mr: 2 }}>Size</ListItemText>
          <FontSizeInput
            value={component.fontSize}
            onCommit={(fontSize) => update({ fontSize })}
          />
        </MenuItem>
        <MenuItem onClick={(e) => setColorAnchor(e.currentTarget)}>
          <ListItemIcon>
            <FormatColorFill fontSize="small" />
          </ListItemIcon>
          <ListItemText>Color</ListItemText>
          <ColorChip color={component.color} highlight={component.highlight} />
          <ChevronRight fontSize="small" sx={{ ml: 1 }} />
        </MenuItem>
        <Divider />
        <MenuItem onClick={run(onMakeAbsolute)}>
          <ListItemIcon>
            <OpenWith fontSize="small" />
          </ListItemIcon>
          <ListItemText>Make absolute</ListItemText>
        </MenuItem>
        <MenuItem onClick={run(onRemove)}>
          <ListItemIcon>
            <DeleteOutline fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
      {/* MUI has no nested menu; a second Menu anchored to the Font row
          reads as one. Closing it alone (click-away) leaves the parent up. */}
      <Menu
        anchorEl={fontAnchor}
        open={Boolean(fontAnchor)}
        onClose={() => setFontAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { sx: { maxHeight: 360 } } }}
      >
        <FontOptions current={current} onSelect={selectFont} />
      </Menu>
      {/* Same nested-menu trick as Font. Both rows live in one popover: ink
          and highlighter are chosen against each other — yellow marker under
          white ink is unreadable, and you want to see that as you pick. */}
      <Menu
        anchorEl={colorAnchor}
        open={Boolean(colorAnchor)}
        onClose={() => setColorAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <ColorOptions
          label="Text"
          clearLabel="Default"
          value={component.color}
          onSelect={(color) => update({ color })}
        />
        <Divider />
        <ColorOptions
          label="Highlight"
          clearLabel="None"
          value={component.highlight}
          onSelect={(highlight) => update({ highlight })}
        />
      </Menu>
    </>
  );
};
