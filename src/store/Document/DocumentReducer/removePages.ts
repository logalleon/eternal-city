import { PAGES_PER_SHEET } from "../../../types";
import { renumber } from "./sheets";
import { DocumentState } from "./types";

// Trims the last sheet. Refuses to go below one sheet, which is what makes
// the covers structurally undeletable.
export const removePages = (state: DocumentState): DocumentState => {
  if (state.pages.length <= PAGES_PER_SHEET) return state;
  const pages = renumber(state.pages.slice(0, -PAGES_PER_SHEET));
  return { ...state, pages, numberOfPages: pages.length };
};
