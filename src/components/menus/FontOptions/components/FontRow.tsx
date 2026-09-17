import { FC, MouseEvent } from "react";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import { Star, StarBorder } from "@mui/icons-material";
import { BlockFont, fontLabel, fontStack } from "../../../../types";

/**
 * @generated — One face in the pick list: the label, self-previewed in its
 * own face, and a star that pins it to the top of the list. The star stops
 * propagation so starring doesn't also select. A plain span carries the
 * label rather than ListItemText, whose Typography would override the row's
 * fontFamily with the theme's.
 */
export const FontRow: FC<{
  font: BlockFont;
  selected: boolean;
  favorite: boolean;
  onSelect: (font: BlockFont) => void;
  onToggleFavorite: (font: BlockFont) => void;
}> = ({ font, selected, favorite, onSelect, onToggleFavorite }) => {
  const label = fontLabel(font);
  const toggle = (event: MouseEvent) => {
    event.stopPropagation();
    onToggleFavorite(font);
  };

  return (
    <MenuItem
      selected={selected}
      onClick={() => onSelect(font)}
      sx={{ fontFamily: fontStack(font), gap: 2 }}
    >
      <span style={{ flex: 1 }}>{label}</span>
      <IconButton
        size="small"
        edge="end"
        aria-label={favorite ? `unfavorite ${label}` : `favorite ${label}`}
        title={favorite ? "Remove from favorites" : "Add to favorites"}
        onClick={toggle}
      >
        {favorite ? <Star fontSize="small" /> : <StarBorder fontSize="small" />}
      </IconButton>
    </MenuItem>
  );
};
