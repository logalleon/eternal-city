/**
 * The typefaces an author can pick from. String values, like every other enum
 * here, because `Object.values` is used on it and because the value is what
 * lands in the save file — a numeric enum would carry a reverse mapping into
 * FONTS and would re-font every saved document if a member were ever reordered.
 */
export enum Font {
  Fraunces = "Fraunces",
  Jost = "Jost",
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
  [Font.Fraunces]: {
    label: "Fraunces",
    family: "Fraunces",
    fallback: "Georgia, serif",
  },
  [Font.Jost]: {
    label: "Jost",
    family: "Jost",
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
 * The two faces the app shipped before it was public were commercial and could
 * not be redistributed. Saves from then still name them, so they are mapped to
 * their open replacements on load (see `parse` in documentStorage) — otherwise
 * the old names would read as system fonts and resolve to whatever the machine
 * happens to have installed.
 */
const RETIRED_FONTS = new Map<string, Font>([
  ["Souvenir", Font.Fraunces],
  ["FuturaBold", Font.Jost],
]);

export const replaceRetiredFont = (font: string): BlockFont =>
  RETIRED_FONTS.get(font) ?? font;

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
 * Falling back to Fraunces is what makes a block saved before fonts existed
 * render exactly as it did. Weight and style deliberately stay with the leaf
 * that wants them — a heading asks for 700 and a byline for italic, and the
 * browser resolves that to a real cut or a synthesized one per typeface.
 */
export const fontStack = (font?: BlockFont): string => {
  const spec = FONT_SPECS[(font as Font) ?? Font.Fraunces];
  // A system face: the family verbatim, with a generic tail so a family this
  // machine doesn't have still reads as prose rather than as a UA guess.
  return spec ? `${spec.family}, ${spec.fallback}` : `"${font}", serif`;
};

/**
 * @generated — The menu/tooltip name for a face: the curated label for a
 * bundled font, the family itself for a system one, Fraunces for none.
 */
export const fontLabel = (font?: BlockFont): string => {
  if (font === undefined) return FONT_SPECS[Font.Fraunces].label;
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

/**
 * @generated — Line height is a unitless multiple of the font size, so it
 * scales with a size change instead of fighting it. Fractional on purpose
 * (1.15, 1.4 are the leaf defaults) and kept to two decimals so a save can't
 * carry float noise. Absent = the leaf variant's own leading.
 */
export const MIN_LINE_HEIGHT = 0.5;
export const MAX_LINE_HEIGHT = 4;
/** The spinner's increment; typed values keep two decimals. */
export const LINE_HEIGHT_STEP = 0.05;

export const clampLineHeight = (value: number): number =>
  Math.min(
    MAX_LINE_HEIGHT,
    Math.max(MIN_LINE_HEIGHT, Math.round(value * 100) / 100)
  );
