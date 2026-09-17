import { FC, useContext, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { Check, LinkOff } from "@mui/icons-material";
import { TextBlock, TextStyle, fontLabel } from "../../../../types";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";
import { ColorChip } from "./ColorChip";
import { nested } from "./nested";

/** @generated — One line of typography, for the row under a style's name. */
const styleSummary = (style: TextStyle): string =>
  `${fontLabel(style.font)} · ${
    style.fontSize === undefined ? "Auto" : `${style.fontSize}px`
  }`;

/**
 * @generated
 * The project's styles, for one text block: a name field that captures the
 * block's current typography as a new style and links it; the existing
 * styles, the linked one check-marked, each linking on click; and Detach
 * while linked. Nothing here deletes a style — there is no such action.
 *
 * The field swallows keys so MenuList doesn't read typing as navigation,
 * the same as PxInput and the color input.
 */
export const StyleSubmenu: FC<{
  anchor: HTMLElement | null;
  pageId: string;
  component: TextBlock;
  onClose: () => void;
}> = ({ anchor, pageId, component, onClose }) => {
  const { styles } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const [name, setName] = useState("");
  const list = Object.values(styles);
  const target = { pageId, componentId: component.id };

  const create = () => {
    if (name.trim() === "") return;
    dispatch({
      type: DocumentActionTypes.CREATE_STYLE,
      payload: { ...target, name },
    });
    setName("");
    onClose();
  };

  const link = (styleId: string) => {
    dispatch({
      type: DocumentActionTypes.SET_COMPONENT_STYLE,
      payload: { ...target, styleId },
    });
    onClose();
  };

  const detach = () => {
    dispatch({ type: DocumentActionTypes.CLEAR_COMPONENT_STYLE, payload: target });
    onClose();
  };

  return (
    <Menu
      anchorEl={anchor}
      open={Boolean(anchor)}
      onClose={onClose}
      {...nested}
      slotProps={{ paper: { sx: { maxHeight: 360 } } }}
    >
      <Box sx={{ display: "flex", gap: 1, px: 2, py: 1 }}>
        <TextField
          size="small"
          variant="outlined"
          placeholder="New style name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
              e.preventDefault();
              create();
            }
          }}
          slotProps={{ htmlInput: { "aria-label": "new style name" } }}
          sx={{
            width: 160,
            "& .MuiOutlinedInput-root": { height: 32 },
            "& .MuiInputBase-input": { px: 1, py: 0 },
          }}
        />
        <Button
          size="small"
          variant="outlined"
          disabled={name.trim() === ""}
          onClick={create}
        >
          Create
        </Button>
      </Box>
      {list.length > 0 && <Divider />}
      {list.map((style) => (
        <MenuItem
          key={style.id}
          selected={style.id === component.styleId}
          onClick={() => link(style.id)}
        >
          <ListItemIcon>
            {style.id === component.styleId && <Check fontSize="small" />}
          </ListItemIcon>
          <ListItemText secondary={styleSummary(style)} sx={{ mr: 2 }}>
            {style.name}
          </ListItemText>
          <ColorChip color={style.color} />
        </MenuItem>
      ))}
      {component.styleId !== undefined && <Divider />}
      {component.styleId !== undefined && (
        <MenuItem onClick={detach}>
          <ListItemIcon>
            <LinkOff fontSize="small" />
          </ListItemIcon>
          <ListItemText>Detach</ListItemText>
        </MenuItem>
      )}
    </Menu>
  );
};
