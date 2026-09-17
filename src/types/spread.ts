import { Page } from "./document";

/**
 * A stapled zine is built from folded sheets, so the page count is always a
 * multiple of four. The minimum zine is a single sheet folded once: a cover
 * (back + front) and two interior pages.
 */
export const PAGES_PER_SHEET = 4;

/**
 * Laid flat, the outermost sheet reads back cover on the left, front cover on
 * the right — which is why slot 1 is the back cover. Pages pair off from there:
 * (1,2) (3,4) (5,6), left slot first.
 */
export enum PageSide {
  Left = "Left",
  Right = "Right",
  /** Stacked view — no facing page, so no gutter. */
  Solo = "Solo",
}

/** Which slots are covers, keyed off the 1-based `page.number`. */
const COVER_LABELS: Record<number, string> = {
  1: "Back Cover",
  2: "Front Cover",
};

/**
 * Slot 1 is the back cover and slot 2 the front cover, so interior numbering
 * restarts at 1 on slot 3. Odd interiors land on the left of a spread.
 */
export const pageLabel = (number: number): string =>
  COVER_LABELS[number] ?? String(number - 2);

/**
 * @generated
 * Which side of its facing pair a slot sits on, and so which of its trim edges
 * is the fold. Derived from the document rather than from the view, because
 * `PageSide` collapses to `Solo` in stacked view and imposition has to answer
 * this with no view at all. Slots pair off with the lower slot on the left, so
 * odd slots read left.
 */
export const foldSide = (number: number): PageSide.Left | PageSide.Right =>
  number % 2 === 1 ? PageSide.Left : PageSide.Right;

/** Pair pages into facing spreads: (0,1) (2,3) (4,5) … */
export const toSpreads = (pages: Page[]): Page[][] =>
  pages.reduce<Page[][]>((spreads, page, i) => {
    if (i % 2 === 0) spreads.push([page]);
    else spreads[spreads.length - 1].push(page);
    return spreads;
  }, []);

/** @generated — The other page of a slot's facing pair, in slot order. */
export const facingPage = (pages: Page[], index: number): Page | undefined =>
  pages[index % 2 === 0 ? index + 1 : index - 1];
