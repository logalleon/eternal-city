import { PAGES_PER_SHEET, Page } from "../types";

/**
 * @generated
 * One side of one printed sheet: two pages butted at the fold, landscape.
 * `left` and `right` are physical positions on the paper, not reading order.
 */
export type SheetFace = { left: Page; right: Page };

/**
 * @generated
 * Lay the slots out on sheet faces for a half-fold booklet, outermost sheet
 * first, each sheet's front face followed by its back so the PDF prints
 * double-sided (flip on the short edge) straight through.
 *
 * In reading order (1 = front cover), page n shares a face with total + 1 − n;
 * the front of sheet s carries (total − 2s + 2, 2s − 1) and the back
 * (2s, total − 2s + 1). Reading order maps onto the slot array by rotation —
 * the back cover is reading page `total` but slot 1 — which is the `% total`.
 * The page count is a multiple of four by construction, so no padding.
 */
export const impose = (pages: Page[]): SheetFace[] => {
  const total = pages.length;
  const at = (reading: number): Page => pages[reading % total];
  const faces: SheetFace[] = [];
  for (let sheet = 1; sheet <= total / PAGES_PER_SHEET; sheet++) {
    const outer = 2 * sheet - 1;
    faces.push({ left: at(total + 1 - outer), right: at(outer) });
    faces.push({ left: at(outer + 1), right: at(total - outer) });
  }
  return faces;
};

/**
 * @generated
 * The paper a face prints on is exactly two trims wide, kept as a CSS length
 * because @page cannot read custom properties or calc(). This is 2 × the
 * trim, not the nearest stock size: an A5 booklet is 296mm, not A4's 297mm,
 * so the fold stays at the true gutter.
 */
export const sheetWidth = (pageWidth: string): string => {
  const match = /^([\d.]+)(in|mm)$/.exec(pageWidth.trim());
  if (!match) return pageWidth;
  const [, value, unit] = match;
  return `${2 * parseFloat(value)}${unit}`;
};

/**
 * @generated
 * The page printed on the other side of this one's leaf — the half-sheet it
 * shares paper with. In reading order a leaf's front is an odd page and its
 * back the even page after it: (1,2) (3,4) … Slot order is reading order
 * rotated by one (the back cover is reading page `total` but slot 1), so
 * convert, pair off, and convert back.
 */
export const overleaf = (pages: Page[], number: number): Page | undefined => {
  const total = pages.length;
  if (total === 0) return undefined;
  const reading = number === 1 ? total : number - 1;
  const mate = reading % 2 === 1 ? reading + 1 : reading - 1;
  return pages[mate % total];
};
