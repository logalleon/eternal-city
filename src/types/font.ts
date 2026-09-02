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
 * The CSS stack for a block's face.
 *
 * Falling back to Souvenir is what makes a block saved before fonts existed
 * render exactly as it did. Weight and style deliberately stay with the leaf
 * that wants them — a heading asks for 700 and a byline for italic, and the
 * browser resolves that to a real cut or a synthesized one per typeface.
 */
export const fontStack = (font?: Font): string => {
  const spec = FONT_SPECS[font ?? Font.Souvenir];
  return `${spec.family}, ${spec.fallback}`;
};
