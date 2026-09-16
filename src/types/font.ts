/**
 * The typefaces an author can pick from. String values, like every other enum
 * here, because `Object.values` is used on it and because the value is what
 * lands in the save file — a numeric enum would carry a reverse mapping into
 * FONTS and would re-font every saved document if a member were ever reordered.
 */
export enum Font {
  Souvenir = "Souvenir",
  FuturaBold = "FuturaBold",
  SpecialElite = "SpecialElite",
  CourierPrime = "CourierPrime",
  Oswald = "Oswald",
  PermanentMarker = "PermanentMarker",
}

export type FontSpec = {
  label: string;
  /**
   * The single `@font-face` family. Cuts come from the weight/style descriptors
   * in _fonts.scss, not from separate families here — so nothing in TS needs to
   * know which files a typeface ships.
   */
  family: string;
  /** Generic tail, so a failed load still reads roughly the way it should. */
  fallback: string;
};

export const FONT_SPECS: Record<Font, FontSpec> = {
  [Font.Souvenir]: {
    label: "Souvenir",
    family: "Souvenir",
    fallback: "Georgia, serif",
  },
  [Font.FuturaBold]: {
    label: "Futura Bold",
    family: "Futura",
    fallback: "sans-serif",
  },
  [Font.SpecialElite]: {
    label: "Special Elite",
    family: "'Special Elite'",
    fallback: "'Courier New', monospace",
  },
  [Font.CourierPrime]: {
    label: "Courier Prime",
    family: "'Courier Prime'",
    fallback: "'Courier New', monospace",
  },
  [Font.Oswald]: {
    label: "Oswald",
    family: "Oswald",
    fallback: "Impact, sans-serif",
  },
  [Font.PermanentMarker]: {
    label: "Permanent Marker",
    family: "'Permanent Marker'",
    fallback: "cursive",
  },
};

export const FONTS = Object.values(Font);

/**
 * @generated — A system-installed typeface, named by family. The `& {}` brand
 * keeps Font's members in autocomplete while admitting any family string, so a
 * save from a machine with fonts this one lacks still typechecks — and, per
 * documentStorage, still loads.
 */
export type SystemFont = string & {};

/** Any face a text block can carry: bundled, or installed on this machine. */
export type BlockFont = Font | SystemFont;

/**
 * The CSS stack for a block's face.
 *
 * Falling back to Souvenir is what makes a block saved before fonts existed
 * render exactly as it did. Weight and style deliberately stay with the leaf
 * that wants them — a heading asks for 700 and a byline for italic, and the
 * browser resolves that to a real cut or a synthesized one per typeface.
 */
export const fontStack = (font?: BlockFont): string => {
  const spec = FONT_SPECS[(font as Font) ?? Font.Souvenir];
  // A system face: the family verbatim, with a generic tail so a family this
  // machine doesn't have still reads as prose rather than as a UA guess.
  return spec ? `${spec.family}, ${spec.fallback}` : `"${font}", serif`;
};

/**
 * @generated — The menu/tooltip name for a face: the curated label for a
 * bundled font, the family itself for a system one, Souvenir for none.
 */
export const fontLabel = (font?: BlockFont): string => {
  if (font === undefined) return FONT_SPECS[Font.Souvenir].label;
  return FONT_SPECS[font as Font]?.label ?? font;
};

/**
 * @generated — Block font sizes are px (MUI's typography unit, rendered at
 * 96dpi like everything else), free-input and clamped. Absent size = the leaf
 * variant's, so every pre-override document renders exactly as it did.
 */
export const MIN_FONT_SIZE = 4;
export const MAX_FONT_SIZE = 64;

export const clampFontSize = (value: number): number =>
  Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(value)));
