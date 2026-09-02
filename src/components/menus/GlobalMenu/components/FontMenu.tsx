import { useContext, useState } from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { TextFields } from "@mui/icons-material";
import { FONTS, FONT_SPECS, Font, fontStack } from "../../../../types";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";

/**
 * The face each new text block is stamped with. Six options, so it takes the
 * popover idiom rather than a ToggleButtonGroup.
 *
 * Icon-only: the toolbar is already at capacity, and "Permanent Marker" as
 * button text is half again the longest page-size label. The current choice
 * shows in the tooltip and as the selected item.
 *
 * Editing-mode only, like PageCountMenu — it does nothing except at insert.
 */
export const FontMenu = () => {
  const { newBlockFont } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const close = () => setAnchorEl(null);

  const select = (font: Font) => () => {
    dispatch({ type: DocumentActionTypes.SET_NEW_BLOCK_FONT, payload: font });
    close();
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        aria-label={`font for new text: ${FONT_SPECS[newBlockFont].label}`}
        title={`New text: ${FONT_SPECS[newBlockFont].label}`}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{ minWidth: 0, px: 1 }}
      >
        <TextFields fontSize="small" />
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={close}>
        {FONTS.map((font) => (
          <MenuItem
            key={font}
            selected={font === newBlockFont}
            onClick={select(font)}
            // Each option previews itself — the fastest way to pick a face.
            sx={{ fontFamily: fontStack(font) }}
          >
            {FONT_SPECS[font].label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
