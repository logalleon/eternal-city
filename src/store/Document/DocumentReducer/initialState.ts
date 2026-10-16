import { Columns, Font, PAGES_PER_SHEET, PageSize } from "../../../types";
import { blankSheet, renumber } from "./sheets";
import { DocumentState } from "./types";

// The smallest zine: a single sheet folded once, giving a back cover, a front
// cover, and two interior pages.
// @generated — A factory so File › New gets fresh page ids, not the ids of
// the document the app booted with.
export const createDocumentState = (): DocumentState => ({
  numberOfPages: PAGES_PER_SHEET,
  pageSize: PageSize.Letter,
  newBlockFont: Font.Souvenir,
  styles: {},
  columns: Columns.Two,
  showPageNumbers: false,
  firstPageNumber: 1,
  pages: renumber(blankSheet()),
});

export const initialDocumentState: DocumentState = createDocumentState();
