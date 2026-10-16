/**
 * @generated
 * Image filters and blend modes as preset tables. Deliberately dependency-free
 * — plain enums mapped to CSS strings — so it can be lifted into another
 * project as-is. Absent on a block means none / normal.
 *
 * Filter changes the image's own pixels (CSS `filter`). Blend changes how it
 * combines with what sits beneath it (CSS `mix-blend-mode`): Multiply on a
 * scanned drawing drops its white paper out, so the lines lie over whatever
 * art is below.
 */
export enum ImageFilter {
  Grayscale = "Grayscale",
  Photocopy = "Photocopy",
  Sepia = "Sepia",
  Faded = "Faded",
  Punchy = "Punchy",
  Invert = "Invert",
  HueShift = "HueShift",
  Soft = "Soft",
}

export const IMAGE_FILTER_CSS: Record<ImageFilter, string> = {
  [ImageFilter.Grayscale]: "grayscale(1)",
  // Crushed to near black-and-white, like a cheap photocopier.
  [ImageFilter.Photocopy]: "grayscale(1) contrast(2.5) brightness(1.1)",
  [ImageFilter.Sepia]: "sepia(1)",
  [ImageFilter.Faded]: "contrast(0.8) brightness(1.15) saturate(0.6)",
  [ImageFilter.Punchy]: "saturate(1.8) contrast(1.2)",
  [ImageFilter.Invert]: "invert(1)",
  [ImageFilter.HueShift]: "hue-rotate(180deg)",
  // A physical length, so the softness is the same on screen and paper.
  [ImageFilter.Soft]: "blur(0.015in)",
};

export const IMAGE_FILTER_LABEL: Record<ImageFilter, string> = {
  [ImageFilter.Grayscale]: "Grayscale",
  [ImageFilter.Photocopy]: "Photocopy",
  [ImageFilter.Sepia]: "Sepia",
  [ImageFilter.Faded]: "Faded",
  [ImageFilter.Punchy]: "Punchy",
  [ImageFilter.Invert]: "Invert",
  [ImageFilter.HueShift]: "Hue shift",
  [ImageFilter.Soft]: "Soft",
};

/** Values are the CSS keywords themselves. */
export enum BlendMode {
  Multiply = "multiply",
  Screen = "screen",
  Overlay = "overlay",
  Darken = "darken",
  Lighten = "lighten",
  ColorBurn = "color-burn",
  Difference = "difference",
  Luminosity = "luminosity",
}

export const BLEND_MODE_LABEL: Record<BlendMode, string> = {
  [BlendMode.Multiply]: "Multiply",
  [BlendMode.Screen]: "Screen",
  [BlendMode.Overlay]: "Overlay",
  [BlendMode.Darken]: "Darken",
  [BlendMode.Lighten]: "Lighten",
  [BlendMode.ColorBurn]: "Color burn",
  [BlendMode.Difference]: "Difference",
  [BlendMode.Luminosity]: "Luminosity",
};

export const BLEND_MODE_HINT: Record<BlendMode, string> = {
  [BlendMode.Multiply]: "White drops out — ink over art",
  [BlendMode.Screen]: "Black drops out — light over dark",
  [BlendMode.Overlay]: "Contrast from both layers",
  [BlendMode.Darken]: "Keeps the darker of each pixel",
  [BlendMode.Lighten]: "Keeps the lighter of each pixel",
  [BlendMode.ColorBurn]: "Deep, saturated darks",
  [BlendMode.Difference]: "Inverts where layers overlap",
  [BlendMode.Luminosity]: "This image's tones, the colors beneath",
};

export const isImageFilter = (value: unknown): value is ImageFilter =>
  Object.values(ImageFilter).includes(value as ImageFilter);

export const isBlendMode = (value: unknown): value is BlendMode =>
  Object.values(BlendMode).includes(value as BlendMode);

export const imageFilterCss = (filter?: ImageFilter): string | undefined =>
  filter === undefined ? undefined : IMAGE_FILTER_CSS[filter];
