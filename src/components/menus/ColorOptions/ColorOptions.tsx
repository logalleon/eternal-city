import { FC } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import { BlockColor, PICKER_FALLBACK, SWATCHES, colorLabel } from "../../../types";

const SWATCH_SIZE = 22;

/**
 * Every cell is the same square, so the grid stays a grid. The border and the
 * clear cell take palette keys, not INK/PAPER, so they follow the chrome
 * colors the picker itself can change. @generated
 */
const cell = {
  width: SWATCH_SIZE,
  height: SWATCH_SIZE,
  border: 1,
  borderColor: "text.primary",
  boxSizing: "border-box" as const,
};

// @generated — same rule as the border: a palette key, so the ring follows
// the chrome ink instead of announcing itself in oxblood.
const selectedRing = {
  outline: "2px solid",
  outlineColor: "text.primary",
  outlineOffset: 1,
};

/**
 * @generated
 * One row of the color picker: the quick swatches, a "clear" cell, and the
 * native `<input type="color">` for anything else. Used twice — once for ink,
 * once for the highlighter — because both want the same vocabulary and the
 * only thing that differs is what "no color" means.
 *
 * Native rather than a library: the OS picker already has eyedropper, hex
 * entry and the system's own palettes, and it costs no bytes. Its `change`
 * fires as the author drags, so the block recolors live.
 *
 * Nothing here closes the menu. Picking a color is a thing you do several
 * times in a row while watching the page, unlike Font, which is one decision.
 */
export const ColorOptions: FC<{
  label: string;
  /** What "no override" means here — "Default" for ink, "None" for highlight. */
  clearLabel: string;
  value?: BlockColor;
  onSelect: (color: BlockColor | undefined) => void;
}> = ({ label, clearLabel, value, onSelect }) => (
  <Box sx={{ px: 2, py: 1 }}>
    <Typography variant="caption" sx={{ color: "text.secondary" }}>
      {label} · {value === undefined ? clearLabel : colorLabel(value)}
    </Typography>
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: `repeat(6, ${SWATCH_SIZE}px)`,
        gap: 0.5,
        mt: 0.5,
      }}
    >
      {SWATCHES.map((swatch) => (
        <ButtonBase
          key={swatch.value}
          title={swatch.label}
          aria-label={`${label}: ${swatch.label}`}
          onClick={() => onSelect(swatch.value)}
          sx={{
            ...cell,
            backgroundColor: swatch.value,
            ...(value?.toLowerCase() === swatch.value.toLowerCase()
              ? selectedRing
              : {}),
          }}
        />
      ))}
      {/* The slash reads as "none" the way it does on a swatch book — and it
          has to be drawn, because an empty square is just white. */}
      <ButtonBase
        title={clearLabel}
        aria-label={`${label}: ${clearLabel}`}
        onClick={() => onSelect(undefined)}
        sx={{
          ...cell,
          backgroundColor: "background.paper",
          backgroundImage: `linear-gradient(to top right, transparent calc(50% - 1px), var(--chrome-ink) calc(50% - 1px), var(--chrome-ink) calc(50% + 1px), transparent calc(50% + 1px))`,
          ...(value === undefined ? selectedRing : {}),
        }}
      />
      {/* Stops at the input: MenuList would otherwise read arrow keys and
          typing as navigation and move focus out of the field. */}
      <Box
        component="input"
        type="color"
        title={`${label}: custom…`}
        aria-label={`${label}: custom color`}
        value={value ?? PICKER_FALLBACK}
        onChange={(e) => onSelect(e.target.value)}
        onKeyDown={(e) => e.stopPropagation()}
        sx={{
          ...cell,
          gridColumn: "span 2",
          width: SWATCH_SIZE * 2 + 4,
          padding: 0,
          background: "background.paper",
          cursor: "pointer",
        }}
      />
    </Box>
  </Box>
);
