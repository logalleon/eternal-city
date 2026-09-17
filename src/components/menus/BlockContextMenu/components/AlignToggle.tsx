import { FC } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import {
  FormatAlignCenter,
  FormatAlignJustify,
  FormatAlignLeft,
  FormatAlignRight,
} from "@mui/icons-material";
import { TextAlign } from "../../../../types";

const ICON: Record<TextAlign, typeof FormatAlignLeft> = {
  [TextAlign.Left]: FormatAlignLeft,
  [TextAlign.Center]: FormatAlignCenter,
  [TextAlign.Right]: FormatAlignRight,
  [TextAlign.Justify]: FormatAlignJustify,
};

/**
 * @generated — Four options, but a toggle group rather than a submenu: they
 * are icons, not words, and read as one control. Left
 * is stored as "unset" so the block keeps the shape it had before alignment
 * existed and a save from then still round-trips byte for byte.
 */
export const AlignToggle: FC<{
  value?: TextAlign;
  onChange: (align: TextAlign | undefined) => void;
}> = ({ value = TextAlign.Left, onChange }) => (
  <ToggleButtonGroup
    size="small"
    exclusive
    value={value}
    onChange={(_e, next: TextAlign | null) => {
      if (next) onChange(next === TextAlign.Left ? undefined : next);
    }}
  >
    {Object.values(TextAlign).map((align) => {
      const Icon = ICON[align];
      return (
        <ToggleButton key={align} value={align} aria-label={`align ${align}`}>
          <Icon fontSize="small" />
        </ToggleButton>
      );
    })}
  </ToggleButtonGroup>
);
