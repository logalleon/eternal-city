/**
 * @generated
 * A horizontal rule between flow blocks. Every field is optional and absent
 * means the default below, so a save never has to carry a value the author
 * didn't touch. `padding` is the same above and below — one number, not a
 * pair — and, like `thickness`, is px: the divider is chrome-sized in the
 * same unit as font size, not page geometry.
 */
export enum DividerStyle {
  Solid = "solid",
  Dashed = "dashed",
  Dotted = "dotted",
  Double = "double",
}

export const isDividerStyle = (value: unknown): value is DividerStyle =>
  Object.values(DividerStyle).includes(value as DividerStyle);

export const DIVIDER_STYLE_LABEL: Record<DividerStyle, string> = {
  [DividerStyle.Solid]: "Solid",
  [DividerStyle.Dashed]: "Dashed",
  [DividerStyle.Dotted]: "Dotted",
  [DividerStyle.Double]: "Double",
};

export const DEFAULT_DIVIDER_PADDING = 8;
export const DEFAULT_DIVIDER_THICKNESS = 1;
export const DEFAULT_DIVIDER_STYLE = DividerStyle.Solid;

export const MIN_DIVIDER_PADDING = 0;
export const MAX_DIVIDER_PADDING = 200;
export const MIN_DIVIDER_THICKNESS = 1;
export const MAX_DIVIDER_THICKNESS = 32;

const clampInt = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.round(value)));

export const clampDividerPadding = (value: number): number =>
  clampInt(value, MIN_DIVIDER_PADDING, MAX_DIVIDER_PADDING);

export const clampDividerThickness = (value: number): number =>
  clampInt(value, MIN_DIVIDER_THICKNESS, MAX_DIVIDER_THICKNESS);
