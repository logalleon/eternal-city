import { FC } from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import {
  ChevronRight,
  GridOn,
  Layers,
  PhotoFilter,
} from "@mui/icons-material";
import {
  BLEND_MODE_LABEL,
  IMAGE_FILTER_LABEL,
  Image,
} from "../../../../types";

/**
 * @generated — The image's effects: a pixel filter, a blend mode, and
 * pixel-crisp scaling. The toggle leaves the menu open, so the change can be
 * judged on the page before moving on.
 */
export const ImageRows: FC<{
  image: Image;
  onOpenFilter: (anchor: HTMLElement) => void;
  onOpenBlend: (anchor: HTMLElement) => void;
  onTogglePixelated: () => void;
}> = ({ image, onOpenFilter, onOpenBlend, onTogglePixelated }) => (
  <>
    <MenuItem onClick={(e) => onOpenFilter(e.currentTarget)}>
      <ListItemIcon>
        <PhotoFilter fontSize="small" />
      </ListItemIcon>
      <ListItemText
        secondary={image.filter ? IMAGE_FILTER_LABEL[image.filter] : "None"}
      >
        Filter
      </ListItemText>
      <ChevronRight fontSize="small" sx={{ ml: 2 }} />
    </MenuItem>
    <MenuItem onClick={(e) => onOpenBlend(e.currentTarget)}>
      <ListItemIcon>
        <Layers fontSize="small" />
      </ListItemIcon>
      <ListItemText
        secondary={image.blend ? BLEND_MODE_LABEL[image.blend] : "Normal"}
      >
        Blend
      </ListItemText>
      <ChevronRight fontSize="small" sx={{ ml: 2 }} />
    </MenuItem>
    <MenuItem onClick={onTogglePixelated}>
      <ListItemIcon>
        <GridOn fontSize="small" />
      </ListItemIcon>
      <ListItemText secondary="Hard edges for dithers">Pixel-crisp</ListItemText>
      <Switch
        size="small"
        edge="end"
        checked={image.pixelated === true}
        tabIndex={-1}
        sx={{ ml: 1, pointerEvents: "none" }}
      />
    </MenuItem>
    <Divider />
  </>
);
