import { NaturalSize, PAGE_SPECS, PageSize } from "../types";

/** The browser's fixed CSS reference: 96 device-independent pixels per inch. */
const PX_PER_IN = 96;
const MM_PER_IN = 25.4;

const PX_PER_UNIT: Record<string, number> = {
  in: PX_PER_IN,
  mm: PX_PER_IN / MM_PER_IN,
};

/**
 * Convert one of the physical CSS lengths in PAGE_SPECS to screen pixels.
 *
 * Page geometry is authored in `in`/`mm` so print stays correct, but fitting a
 * spread to the viewport is a pixel comparison. Deriving the pixel value here
 * keeps PAGE_SPECS the single source of truth instead of duplicating numeric
 * widths, and avoids measuring an element that is itself being scaled.
 */
export const cssLengthToPx = (length: string): number => {
  const match = /^([\d.]+)(in|mm)$/.exec(length.trim());
  if (!match) return 0;
  const [, value, unit] = match;
  return parseFloat(value) * PX_PER_UNIT[unit];
};

/** Width of two facing pages butted together, in screen pixels. */
export const spreadWidthPx = (pageSize: PageSize): number =>
  2 * cssLengthToPx(PAGE_SPECS[pageSize].width);

/** @generated — One page's box in screen pixels, for fitting single view. */
export const pageSizePx = (pageSize: PageSize): { w: number; h: number } => ({
  w: cssLengthToPx(PAGE_SPECS[pageSize].width),
  h: cssLengthToPx(PAGE_SPECS[pageSize].height),
});

/**
 * @generated
 * The screen-only `zoom` on .document-canvas. Pointer deltas arrive in
 * viewport pixels, so drag math has to divide it back out before converting
 * to physical units. Defaults to 1, which is also what print sees.
 */
export const currentViewScale = (): number => {
  const canvas = document.querySelector(".document-canvas");
  if (!canvas) return 1;
  const value = parseFloat(
    getComputedStyle(canvas).getPropertyValue("--view-scale"),
  );
  return Number.isFinite(value) && value > 0 ? value : 1;
};

/** @generated — Viewport pixels to inches, undoing the view scale first. */
export const pxToInches = (px: number): number =>
  px / currentViewScale() / PX_PER_IN;

/** @generated — A PAGE_SPECS length to inches, for clamping drags to the page box. */
export const cssLengthToIn = (length: string): number =>
  cssLengthToPx(length) / PX_PER_IN;

/**
 * @generated
 * An image's printed size in inches: native pixels at 96dpi, times scale. The
 * one place that conversion lives, so the leaf, the insert and the cross-fold
 * test can't disagree about how big an image actually is on paper.
 */
export const imageSizeIn = (natural: NaturalSize, scale = 1): NaturalSize => ({
  w: (natural.w / PX_PER_IN) * scale,
  h: (natural.h / PX_PER_IN) * scale,
});

/**
 * @generated — Effective print resolution: native pixels per printed inch.
 * Width and height agree because scale is uniform.
 */
export const imagePpi = (scale = 1): number => PX_PER_IN / scale;
