import { FC } from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import { ChevronRight, Layers, PhotoFilter } from "@mui/icons-material";
import {
  BLEND_MODE_LABEL,
  IMAGE_FILTER_LABEL,
  Image,
} from "../../../../types";

/** @generated — The image's effects: a pixel filter and a blend mode. */
export const ImageRows: FC<{
  image: Image;
  onOpenFilter: (anchor: HTMLElement) => void;
  onOpenBlend: (anchor: HTMLElement) => void;
}> = ({ image, onOpenFilter, onOpenBlend }) => (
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
    <Divider />
  </>
);
