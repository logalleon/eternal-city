import { v4 } from "uuid";
import { PAGES_PER_SHEET, Page } from "../../../types";

/** One folded sheet's worth of blank pages. */
export const blankSheet = (): Omit<Page, "number">[] =>
  Array.from({ length: PAGES_PER_SHEET }, () => ({
    id: v4(),
    components: [],
  }));

/** Keep page.number sequential after inserts/removals. */
export const renumber = (pages: Omit<Page, "number">[]): Page[] =>
  pages.map((page, i) => ({ ...page, number: i + 1 }));
