import { FC, useContext, useState } from "react";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { TextFields } from "@mui/icons-material";
import { FONTS, FONT_SPECS, FlowComponent, Font, fontStack } from "../../../types";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../../../store/Document";

/**
 * Changes one block's face. Reuses UPDATE_COMPONENT — a font is an ordinary
 * field update, so it needs no action of its own.
 *
 * `onOpenChange` exists because this menu's backdrop swallows the pointer:
 * Editable reveals its toolbar from hover state, and without being told the
 * menu is open it would hide the toolbar the moment the menu appeared.
 */
export const BlockFontMenu: FC<{
  pageId: string;
  component: FlowComponent;
  onOpenChange: (open: boolean) => void;
}> = ({ pageId, component, onOpenChange }) => {
  const dispatch = useContext(DocumentDispatchContext);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const close = () => {
    setAnchorEl(null);
    onOpenChange(false);
  };

  const select = (font: Font) => () => {
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: { pageId, componentId: component.id, changes: { font } },
    });
    close();
  };

  const current = component.font ?? Font.Souvenir;

  return (
    <>
      <IconButton
        size="small"
        aria-label="font"
        title={`Font: ${FONT_SPECS[current].label}`}
        onClick={(e) => {
          setAnchorEl(e.currentTarget);
          onOpenChange(true);
        }}
      >
        <TextFields fontSize="small" />
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={close}>
        {FONTS.map((font) => (
          <MenuItem
            key={font}
            selected={font === current}
            onClick={select(font)}
            sx={{ fontFamily: fontStack(font) }}
          >
            {FONT_SPECS[font].label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
