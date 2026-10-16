import { FC } from "react";
import Box from "@mui/material/Box";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import {
  BLEND_MODE_HINT,
  BLEND_MODE_LABEL,
  BlendMode,
  IMAGE_FILTER_LABEL,
  Image,
  ImageFilter,
  imageFilterCss,
} from "../../../../types";
import { nested } from "./nested";

const THUMB = 40;

/** @generated — The image itself under each preset, so the pick is by eye. */
const Thumb: FC<{ image: Image; filter?: ImageFilter }> = ({
  image,
  filter,
}) => (
  <Box
    component="img"
    src={image.src}
    alt=""
    sx={{
      width: THUMB,
      height: THUMB,
      objectFit: "cover",
      flexShrink: 0,
      ml: 2,
      filter: imageFilterCss(filter),
    }}
  />
);

/**
 * @generated — None is stored as "unset", like a solid divider, so an
 * untouched image carries no field. Picking leaves the menu open: these are
 * tried one after another while watching the page.
 */
export const ImageFilterSubmenu: FC<{
  anchor: HTMLElement | null;
  image: Image;
  onSelect: (filter: ImageFilter | undefined) => void;
  onClose: () => void;
}> = ({ anchor, image, onSelect, onClose }) => (
  <Menu
    anchorEl={anchor}
    open={Boolean(anchor)}
    onClose={onClose}
    {...nested}
    slotProps={{ paper: { sx: { maxHeight: 420 } } }}
  >
    <MenuItem
      selected={image.filter === undefined}
      onClick={() => onSelect(undefined)}
    >
      <ListItemText>None</ListItemText>
      <Thumb image={image} />
    </MenuItem>
    {Object.values(ImageFilter).map((filter) => (
      <MenuItem
        key={filter}
        selected={image.filter === filter}
        onClick={() => onSelect(filter)}
      >
        <ListItemText>{IMAGE_FILTER_LABEL[filter]}</ListItemText>
        <Thumb image={image} filter={filter} />
      </MenuItem>
    ))}
  </Menu>
);

/**
 * @generated — A blend can't be previewed on a thumbnail — it depends on
 * what's beneath — so each mode says what it does instead.
 */
export const ImageBlendSubmenu: FC<{
  anchor: HTMLElement | null;
  image: Image;
  onSelect: (blend: BlendMode | undefined) => void;
  onClose: () => void;
}> = ({ anchor, image, onSelect, onClose }) => (
  <Menu
    anchorEl={anchor}
    open={Boolean(anchor)}
    onClose={onClose}
    {...nested}
    slotProps={{ paper: { sx: { maxHeight: 420 } } }}
  >
    <MenuItem
      selected={image.blend === undefined}
      onClick={() => onSelect(undefined)}
    >
      <ListItemText secondary="Covers what's beneath">Normal</ListItemText>
    </MenuItem>
    {Object.values(BlendMode).map((blend) => (
      <MenuItem
        key={blend}
        selected={image.blend === blend}
        onClick={() => onSelect(blend)}
      >
        <ListItemText secondary={BLEND_MODE_HINT[blend]}>
          {BLEND_MODE_LABEL[blend]}
        </ListItemText>
      </MenuItem>
    ))}
  </Menu>
);
