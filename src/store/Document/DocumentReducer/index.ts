import { clampFirstPageNumber } from "../../../types";
import { addComponent } from "./addComponent";
import { addPages } from "./addPages";
import { makeComponentAbsolute } from "./makeComponentAbsolute";
import { removeComponent } from "./removeComponent";
import { removePages } from "./removePages";
import { reorderAbsoluteComponents } from "./reorderAbsoluteComponents";
import { setPagePaper } from "./setPagePaper";
import { setPageSize } from "./setPageSize";
import {
  clearComponentStyle,
  createStyle,
  setComponentStyle,
  updateStyle,
} from "./styleReducers";
import { toggleFavoriteFont } from "./toggleFavoriteFont";
import { updateComponent } from "./updateComponent";
import { DocumentActionTypes, DocumentActions, DocumentState } from "./types";

export * from "./types";
export * from "./initialState";

export const DocumentReducer = (
  state: DocumentState,
  action: DocumentActions
): DocumentState => {
  switch (action.type) {
    case DocumentActionTypes.ADD_PAGES:
      return addPages(state);
    case DocumentActionTypes.REMOVE_PAGES:
      return removePages(state);
    case DocumentActionTypes.SET_PAGE_SIZE:
      return setPageSize(state, action.payload);
    // @generated — Deliberately does NOT map over pages, unlike SET_PAGE_SIZE
    // directly above. Page size carries an invariant: positions are inches from
    // trim and go stale when the paper changes, so existing content has to
    // move. A font carries no invariant — nothing breaks by leaving it — and
    // each block's font is a choice its author made, so re-fonting them here
    // would silently throw that away. This only seeds the next insert.
    case DocumentActionTypes.SET_NEW_BLOCK_FONT:
      return { ...state, newBlockFont: action.payload };
    // @generated — Like SET_NEW_BLOCK_FONT above: seeds only the next insert,
    // never touches existing blocks.
    case DocumentActionTypes.SET_NEW_BLOCK_FONT_SIZE:
      return { ...state, newBlockFontSize: action.payload };
    case DocumentActionTypes.TOGGLE_FAVORITE_FONT:
      return toggleFavoriteFont(state, action.payload);
    case DocumentActionTypes.LOAD_DOCUMENT:
      return action.payload;
    case DocumentActionTypes.ADD_COMPONENT:
      return addComponent(state, action.payload);
    case DocumentActionTypes.UPDATE_COMPONENT:
      return updateComponent(state, action.payload);
    case DocumentActionTypes.REMOVE_COMPONENT:
      return removeComponent(state, action.payload);
    case DocumentActionTypes.MAKE_COMPONENT_ABSOLUTE:
      return makeComponentAbsolute(state, action.payload);
    case DocumentActionTypes.REORDER_ABSOLUTE_COMPONENTS:
      return reorderAbsoluteComponents(state, action.payload);
    case DocumentActionTypes.CREATE_STYLE:
      return createStyle(state, action.payload);
    case DocumentActionTypes.SET_COMPONENT_STYLE:
      return setComponentStyle(state, action.payload);
    case DocumentActionTypes.CLEAR_COMPONENT_STYLE:
      return clearComponentStyle(state, action.payload);
    case DocumentActionTypes.UPDATE_STYLE:
      return updateStyle(state, action.payload);
    case DocumentActionTypes.SET_COLUMNS:
      return { ...state, columns: action.payload };
    case DocumentActionTypes.SET_SHOW_PAGE_NUMBERS:
      return { ...state, showPageNumbers: action.payload };
    case DocumentActionTypes.SET_FIRST_PAGE_NUMBER:
      return {
        ...state,
        firstPageNumber: clampFirstPageNumber(action.payload),
      };
    case DocumentActionTypes.SET_PAGE_PAPER:
      return setPagePaper(state, action.payload);
    default:
      return state;
  }
};
