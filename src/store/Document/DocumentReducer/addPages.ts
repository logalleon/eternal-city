import { blankSheet, renumber } from "./sheets";
import { DocumentState } from "./types";

// New slots always land at the end, so the covers stay put at slots 1-2.
export const addPages = (state: DocumentState): DocumentState => {
  const pages = renumber([...state.pages, ...blankSheet()]);
  return { ...state, pages, numberOfPages: pages.length };
};
