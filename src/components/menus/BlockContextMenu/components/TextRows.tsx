import { FC } from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import {
  ChevronRight,
  Edit,
  FormatColorFill,
  Style,
  TextFields,
} from "@mui/icons-material";
import { StyleTypography, TextBlock, fontLabel } from "../../../../types";
import { FontSizeInput } from "../../FontSizeInput";
import { LineHeightInput } from "../../LineHeightInput";
import { AlignToggle } from "./AlignToggle";
import { ColorChip } from "./ColorChip";
import { ControlRow } from "./ControlRow";

/**
 * @generated — The rows a text block gets: edit, style, typography, color,
 * align. Submenus are anchored by the caller, which owns the anchor state.
 *
 * `typography` is the block's resolved face/size/ink — its style's when it
 * has one — so the rows show what is on the page, not the inert copies the
 * block carries while linked. Font, Size and Line height go through
 * `updateTypography`, which redefines the style when linked; the Font row
 * says so.
 */
export const TextRows: FC<{
  text: TextBlock;
  typography: StyleTypography;
  styleName?: string;
  update: (changes: Partial<TextBlock>) => void;
  updateTypography: (changes: Partial<StyleTypography>) => void;
  onEdit?: () => void;
  onOpenStyle: (anchor: HTMLElement) => void;
  onOpenFont: (anchor: HTMLElement) => void;
  onOpenColor: (anchor: HTMLElement) => void;
}> = ({
  text,
  typography,
  styleName,
  update,
  updateTypography,
  onEdit,
  onOpenStyle,
  onOpenFont,
  onOpenColor,
}) => (
  <>
    {onEdit && (
      <MenuItem onClick={onEdit}>
        <ListItemIcon>
          <Edit fontSize="small" />
        </ListItemIcon>
        <ListItemText>Edit text</ListItemText>
      </MenuItem>
    )}
    <MenuItem onClick={(e) => onOpenStyle(e.currentTarget)}>
      <ListItemIcon>
        <Style fontSize="small" />
      </ListItemIcon>
      <ListItemText secondary={styleName ?? "None"}>Style</ListItemText>
      <ChevronRight fontSize="small" sx={{ ml: 2 }} />
    </MenuItem>
    <MenuItem onClick={(e) => onOpenFont(e.currentTarget)}>
      <ListItemIcon>
        <TextFields fontSize="small" />
      </ListItemIcon>
      <ListItemText
        secondary={
          styleName === undefined
            ? fontLabel(typography.font)
            : `${fontLabel(typography.font)} · redefines “${styleName}”`
        }
      >
        Font
      </ListItemText>
      <ChevronRight fontSize="small" sx={{ ml: 2 }} />
    </MenuItem>
    <ControlRow label="Size">
      <FontSizeInput
        value={typography.fontSize}
        onCommit={(fontSize) => updateTypography({ fontSize })}
      />
    </ControlRow>
    <ControlRow label="Line height">
      <LineHeightInput
        value={typography.lineHeight}
        onCommit={(lineHeight) => updateTypography({ lineHeight })}
      />
    </ControlRow>
    <MenuItem onClick={(e) => onOpenColor(e.currentTarget)}>
      <ListItemIcon>
        <FormatColorFill fontSize="small" />
      </ListItemIcon>
      <ListItemText>Color</ListItemText>
      <ColorChip color={typography.color} highlight={text.highlight} />
      <ChevronRight fontSize="small" sx={{ ml: 1 }} />
    </MenuItem>
    <ControlRow label="Align">
      <AlignToggle value={text.align} onChange={(align) => update({ align })} />
    </ControlRow>
    <Divider />
  </>
);
