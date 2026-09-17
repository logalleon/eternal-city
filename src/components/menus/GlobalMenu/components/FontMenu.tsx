import { useContext, useState } from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import { TextFields } from "@mui/icons-material";
import { BlockFont, fontLabel } from "../../../../types";
import { FontOptions } from "../../FontOptions";
import { FontSizeInput } from "../../FontSizeInput";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";

/**
 * The face and size each new text block is stamped with. The list is shared
 * with BlockFontMenu (see FontOptions): the project's starred favorites, the
 * bundled faces, then this machine's installed families. Favorites are saved
 * with the document.
 *
 * Icon-only: the toolbar is already at capacity, and "Permanent Marker" as
 * button text is half again the longest page-size label. The current choice
 * shows in the tooltip and as the selected item; the size field beside the
 * button is the new-block size, "Auto" = the leaf variant's own.
 *
 * Editing-mode only, like PageCountMenu — it does nothing except at insert.
 */
export const FontMenu = () => {
  const { newBlockFont, newBlockFontSize } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const close = () => setAnchorEl(null);

  const select = (font: BlockFont) => {
    dispatch({ type: DocumentActionTypes.SET_NEW_BLOCK_FONT, payload: font });
    close();
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        aria-label={`font for new text: ${fontLabel(newBlockFont)}`}
        title={`New text: ${fontLabel(newBlockFont)}`}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{ minWidth: 0, px: 1 }}
      >
        <TextFields fontSize="small" />
      </Button>
      <FontSizeInput
        value={newBlockFontSize}
        onCommit={(size) =>
          dispatch({
            type: DocumentActionTypes.SET_NEW_BLOCK_FONT_SIZE,
            payload: size,
          })
        }
      />
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={close}
        // System families run into the hundreds; scroll rather than tower.
        slotProps={{ paper: { sx: { maxHeight: 360 } } }}
      >
        <FontOptions current={newBlockFont} onSelect={select} />
      </Menu>
    </>
  );
};

