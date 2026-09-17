import { FC } from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import {
  ChevronRight,
  FormatColorFill,
  HorizontalRule,
} from "@mui/icons-material";
import {
  DEFAULT_DIVIDER_PADDING,
  DEFAULT_DIVIDER_STYLE,
  DEFAULT_DIVIDER_THICKNESS,
  DIVIDER_STYLE_LABEL,
  Divider as DividerType,
  MAX_DIVIDER_PADDING,
  MAX_DIVIDER_THICKNESS,
  MIN_DIVIDER_PADDING,
  MIN_DIVIDER_THICKNESS,
} from "../../../../types";
import { PxInput } from "../../PxInput";
import { ControlRow } from "./ControlRow";
import { DividerChip } from "./DividerChip";

/** @generated — The rule controls: padding, thickness, color, style. */
export const DividerRows: FC<{
  divider: DividerType;
  update: (changes: Partial<DividerType>) => void;
  onOpenColor: (anchor: HTMLElement) => void;
  onOpenStyle: (anchor: HTMLElement) => void;
}> = ({ divider, update, onOpenColor, onOpenStyle }) => (
  <>
    <ControlRow label="Padding">
      <PxInput
        value={divider.padding}
        min={MIN_DIVIDER_PADDING}
        max={MAX_DIVIDER_PADDING}
        label="Padding"
        placeholder={String(DEFAULT_DIVIDER_PADDING)}
        onCommit={(padding) => update({ padding })}
      />
    </ControlRow>
    <ControlRow label="Thickness">
      <PxInput
        value={divider.thickness}
        min={MIN_DIVIDER_THICKNESS}
        max={MAX_DIVIDER_THICKNESS}
        label="Thickness"
        placeholder={String(DEFAULT_DIVIDER_THICKNESS)}
        onCommit={(thickness) => update({ thickness })}
      />
    </ControlRow>
    <MenuItem onClick={(e) => onOpenColor(e.currentTarget)}>
      <ListItemIcon>
        <FormatColorFill fontSize="small" />
      </ListItemIcon>
      <ListItemText>Color</ListItemText>
      <DividerChip component={divider} />
      <ChevronRight fontSize="small" sx={{ ml: 1 }} />
    </MenuItem>
    <MenuItem onClick={(e) => onOpenStyle(e.currentTarget)}>
      <ListItemIcon>
        <HorizontalRule fontSize="small" />
      </ListItemIcon>
      <ListItemText
        secondary={DIVIDER_STYLE_LABEL[divider.style ?? DEFAULT_DIVIDER_STYLE]}
      >
        Style
      </ListItemText>
      <ChevronRight fontSize="small" sx={{ ml: 2 }} />
    </MenuItem>
    <Divider />
  </>
);
