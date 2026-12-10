import { BlockColor } from "../../../types";
import type { DocumentState } from "./types";

/**  — Undefined clears back to white. */
export const setPagePaper = (
  state: DocumentState,
  { pageId, paper }: { pageId: string; paper: BlockColor | undefined }
): DocumentState => ({
  ...state,
  pages: state.pages.map((page) =>
    page.id === pageId ? { ...page, paper } : page
  ),
});
