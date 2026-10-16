import type { CSSObject } from "@mui/material/styles";
import {
  BlockColor,
  BlockFont,
  ComponentType,
  StyleId,
  StyleTypography,
  TextAlign,
  TextBlock,
  TextStyle,
  TitleType,
  fontStack,
} from "../types";
import { INK, INK_SECONDARY } from "../theme";

/**
 * @generated
 * What each text leaf is drawn with, in one table.
 *
 * It lives here rather than inside the three leaves because Editable's inline
 * field has to match the rendered block exactly — same face, size, weight and
 * leading — or editing re-wraps the copy and the author is laying out a page
 * that isn't the page they'll print. Two copies of these numbers would drift,
 * and the drift would only show up as a line of text moving.
 */
export type LeafVariant = "h3" | "h4" | "h5" | "h6" | "body1" | "subtitle2";

export type LeafStyle = {
  variant: LeafVariant;
  /**
   * Pinned rather than left to the MUI variant. Headings want 700 — the
   * variants supply 400 (h3–h5) or 500 (h6) — and now that cuts are chosen by
   * descriptor, the weight is what actually selects the bold file, or gets it
   * synthesized on a typeface that ships only one. A byline wants 400 for the
   * same reason in reverse: subtitle2's 500 would let font-matching reach for
   * a bold-italic file on a typeface that has one.
   */
  fontWeight?: number;
  fontStyle?: "italic";
  /** The leaf's own ink, before a block's `color` override. */
  color: string;
  /** Absent = the variant's own leading. */
  lineHeight?: number;
  /** Bottom margin, theme spacing units. Applied by the caller, because the
   * inline field puts it on the field and not on the input. */
  mb: number;
};

// Zine + section titles carry the oxblood accent; sub-headings stay ink.
export const TITLE_STYLE: Record<TitleType, LeafStyle> = {
  [TitleType.ZineTitle]: {
    variant: "h3",
    fontWeight: 700,
    color: INK,
    lineHeight: 1.15,
    mb: 0.5,
  },
  [TitleType.ZineSubtitle]: {
    variant: "h4",
    fontWeight: 700,
    color: INK,
    lineHeight: 1.15,
    mb: 0.5,
  },
  [TitleType.SectionTitle]: {
    variant: "h5",
    fontWeight: 700,
    color: INK,
    lineHeight: 1.15,
    mb: 0.5,
  },
  [TitleType.Subtitle]: {
    variant: "h6",
    fontWeight: 700,
    color: INK,
    lineHeight: 1.15,
    mb: 0.5,
  },
};

export const TEXT_STYLE: LeafStyle = {
  variant: "body1",
  color: INK,
  lineHeight: 1.4,
  mb: 1,
};

export const BYLINE_STYLE: LeafStyle = {
  variant: "subtitle2",
  fontWeight: 400,
  fontStyle: "italic",
  color: INK_SECONDARY,
  mb: 1,
};

/** @generated — The style the block's leaf will render with. */
export const leafStyle = (component: TextBlock): LeafStyle => {
  switch (component.componentType) {
    case ComponentType.Title:
      return TITLE_STYLE[component.titleType];
    case ComponentType.Byline:
      return BYLINE_STYLE;
    default:
      return TEXT_STYLE;
  }
};

/**
 * @generated — The face, size, ink and alignment a text block renders with: its linked
 * style's when it has one, its own otherwise. A dangling id (not in the map)
 * falls back to the block's own fields, which are what the style stamped on
 * link. Highlight is never a style's and stays on the block. Fed to
 * leafSx by every text render path, so the leaf and the inline field agree.
 */
export const typographyOf = (
  component: TextBlock,
  styles: Record<StyleId, TextStyle>,
): StyleTypography => {
  const style =
    component.styleId === undefined ? undefined : styles[component.styleId];
  const { font, fontSize, color, lineHeight, align } = style ?? component;
  return { font, fontSize, color, lineHeight, align };
};

/**
 * @generated — The leaf's style with the block's own overrides on top.
 * `mb` is deliberately not included; see LeafStyle.
 */
export const leafSx = (
  style: LeafStyle,
  overrides: {
    font?: BlockFont;
    fontSize?: number;
    color?: BlockColor;
    align?: TextAlign;
    /** Unitless multiple; absent = the leaf's own leading. */
    lineHeight?: number;
  },
): CSSObject => ({
  fontFamily: fontStack(overrides.font),
  color: overrides.color ?? style.color,
  // Shift+Enter puts a real newline in the block's text, and HTML would
  // otherwise collapse it to a space — so the field showed a line break the
  // page didn't. Wrapping still happens; only the author's own breaks are
  // preserved. The inline field's textarea already behaves this way, which is
  // exactly the mismatch.
  whiteSpace: "pre-wrap",
  ...(style.fontWeight !== undefined ? { fontWeight: style.fontWeight } : {}),
  ...(style.fontStyle !== undefined ? { fontStyle: style.fontStyle } : {}),
  ...(style.lineHeight !== undefined ? { lineHeight: style.lineHeight } : {}),
  ...(overrides.lineHeight !== undefined
    ? { lineHeight: overrides.lineHeight }
    : {}),
  ...(overrides.fontSize !== undefined
    ? { fontSize: `${overrides.fontSize}px` }
    : {}),
  ...(overrides.align !== undefined ? { textAlign: overrides.align } : {}),
});
