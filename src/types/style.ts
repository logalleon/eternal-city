import { TextAlign } from "./align";
import { BlockColor } from "./color";
import { BlockFont } from "./font";

/** @generated — uuid, like a component id. Names are data, not keys. */
export type StyleId = string;

/**
 * @generated
 * A named bundle of typography saved with the project. A block that carries
 * a `styleId` renders with the style's fields at render time — a live link,
 * not a copy — so redefining the style restyles every block that uses it.
 * Highlight is per-block and deliberately not part of one.
 */
export interface TextStyle {
  id: StyleId;
  name: string;
  /** Absent = the leaf variant's default face, as on TextComponent. */
  font?: BlockFont;
  /** px. Absent = the variant's size. Clamped by clampFontSize on the way in. */
  fontSize?: number;
  /** `#rrggbb`, validated by isBlockColor. Absent = the leaf's own ink. */
  color?: BlockColor;
  /** Unitless multiple. Absent = the variant's leading. Clamped by clampLineHeight. */
  lineHeight?: number;
  /** Absent = left, as on TextComponent. */
  align?: TextAlign;
}

/** @generated — The fields a style carries besides its identity. */
export type StyleTypography = Pick<
  TextStyle,
  "font" | "fontSize" | "color" | "lineHeight" | "align"
>;
