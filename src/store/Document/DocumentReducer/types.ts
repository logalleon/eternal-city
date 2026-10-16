import {
  AbsolutePosition,
  BlockColor,
  BlockFont,
  Columns,
  PageComponent,
  Page,
  PageSize,
  StyleId,
  StyleTypography,
  TextStyle,
} from "../../../types";

export type DocumentState = {
  numberOfPages: number;
  // One size for the whole zine — imposition math assumes uniform pages.
  pageSize: PageSize;
  // @generated — Stamped onto each new text block at insert; never read at
  // render. Named for that: it is a template for future content, not a
  // document-wide face. Document state rather than UI because it has to
  // round-trip with the save, and only DocumentState is persisted. Widened
  // from Font to BlockFont when system fonts arrived: a family name is data,
  // not an enum member this build must know.
  newBlockFont: BlockFont;
  // @generated — Stamped alongside newBlockFont. Absent = let each leaf
  // variant pick its size, which is what every document before this field did.
  newBlockFontSize?: number;
  // @generated — Faces pinned to the top of both font pick lists, in the order
  // they were starred. Document state because a project's handful of faces is
  // part of the project and should travel with its save. Absent on every
  // pre-favorites save, which reads as none.
  favoriteFonts?: BlockFont[];
  // @generated — The project's named text styles, keyed by id. Document
  // state because a style changes what prints and has to travel with the
  // save. Absent on a pre-styles save, which reads as none. Styles are never
  // deleted, only detached from blocks.
  styles: Record<StyleId, TextStyle>;
  // @generated — Was UI state; moved here because it changes where the flow
  // breaks, and so what prints. Absent on older saves, which read as Two.
  columns: Columns;
  // @generated — Printed folios on interior pages. Covers never carry one.
  showPageNumbers: boolean;
  // @generated — The folio on the first interior page (slot 3). Also drives
  // the on-screen page labels, so screen and print agree.
  firstPageNumber: number;
  pages: Page[];
};

export enum DocumentActionTypes {
  ADD_PAGES = "ADD_PAGES",
  REMOVE_PAGES = "REMOVE_PAGES",
  SET_PAGE_SIZE = "SET_PAGE_SIZE",
  SET_NEW_BLOCK_FONT = "SET_NEW_BLOCK_FONT",
  SET_NEW_BLOCK_FONT_SIZE = "SET_NEW_BLOCK_FONT_SIZE",
  TOGGLE_FAVORITE_FONT = "TOGGLE_FAVORITE_FONT",
  LOAD_DOCUMENT = "LOAD_DOCUMENT",
  ADD_COMPONENT = "ADD_COMPONENT",
  UPDATE_COMPONENT = "UPDATE_COMPONENT",
  REMOVE_COMPONENT = "REMOVE_COMPONENT",
  MAKE_COMPONENT_ABSOLUTE = "MAKE_COMPONENT_ABSOLUTE",
  REORDER_ABSOLUTE_COMPONENTS = "REORDER_ABSOLUTE_COMPONENTS",
  CREATE_STYLE = "CREATE_STYLE",
  SET_COMPONENT_STYLE = "SET_COMPONENT_STYLE",
  CLEAR_COMPONENT_STYLE = "CLEAR_COMPONENT_STYLE",
  UPDATE_STYLE = "UPDATE_STYLE",
  SET_COLUMNS = "SET_COLUMNS",
  SET_SHOW_PAGE_NUMBERS = "SET_SHOW_PAGE_NUMBERS",
  SET_FIRST_PAGE_NUMBER = "SET_FIRST_PAGE_NUMBER",
  SET_PAGE_PAPER = "SET_PAGE_PAPER",
}

export type DocumentActions =
  // Pages are added and removed a folded sheet at a time, so neither action
  // takes a payload — there is nothing to choose.
  | {
      type: DocumentActionTypes.ADD_PAGES;
    }
  | {
      type: DocumentActionTypes.REMOVE_PAGES;
    }
  | {
      type: DocumentActionTypes.SET_PAGE_SIZE;
      payload: PageSize;
    }
  | {
      type: DocumentActionTypes.SET_NEW_BLOCK_FONT;
      payload: BlockFont;
    }
  // @generated — The input clamps before dispatching; undefined clears the
  // override so inserts fall back to each leaf variant's size.
  | {
      type: DocumentActionTypes.SET_NEW_BLOCK_FONT_SIZE;
      payload: number | undefined;
    }
  // @generated — Stars an unstarred face, unstars a starred one.
  | {
      type: DocumentActionTypes.TOGGLE_FAVORITE_FONT;
      payload: BlockFont;
    }
  // @generated — The whole document at once, from Open. The payload has
  // already passed parse() in documentStorage, so unlike the other actions
  // this one is trusted rather than re-validated.
  | {
      type: DocumentActionTypes.LOAD_DOCUMENT;
      payload: DocumentState;
    }
  | {
      type: DocumentActionTypes.ADD_COMPONENT;
      payload: {
        pageId: string;
        component: PageComponent;
        // Insert after this component; when omitted the block is inserted at
        // the top of the page.
        afterComponentId?: string;
      };
    }
  | {
      type: DocumentActionTypes.UPDATE_COMPONENT;
      payload: {
        pageId: string;
        componentId: string;
        changes: Partial<PageComponent>;
      };
    }
  | {
      type: DocumentActionTypes.REMOVE_COMPONENT;
      payload: { pageId: string; componentId: string };
    }
  // @generated — One-way: an absolute object can only be moved or deleted,
  // so this also closes any open text edit. Moving reuses UPDATE_COMPONENT.
  | {
      type: DocumentActionTypes.MAKE_COMPONENT_ABSOLUTE;
      payload: {
        pageId: string;
        componentId: string;
        /**
         * The page the object pins to, when reflow was displaying the block
         * forward of the page that owns it. Absent or equal to `pageId` =
         * pin in place, the pre-reflow behavior.
         */
        targetPageId?: string;
        position: AbsolutePosition;
      };
    }
  // @generated — Z-order of a page's absolute objects is their array order,
  // so re-layering is just a reorder. Payload is the full id order, bottom
  // (level 1) first.
  | {
      type: DocumentActionTypes.REORDER_ABSOLUTE_COMPONENTS;
      payload: { pageId: string; orderedIds: string[] };
    }
  // @generated — Captures the block's current typography as a new named style
  // and links the block to it: one action, so one undo step.
  | {
      type: DocumentActionTypes.CREATE_STYLE;
      payload: { pageId: string; componentId: string; name: string };
    }
  // @generated — Links a block to an existing style.
  | {
      type: DocumentActionTypes.SET_COMPONENT_STYLE;
      payload: { pageId: string; componentId: string; styleId: StyleId };
    }
  // @generated — Unlinks a block; it keeps the style's values as its own.
  | {
      type: DocumentActionTypes.CLEAR_COMPONENT_STYLE;
      payload: { pageId: string; componentId: string };
    }
  // @generated — Redefines a style, and with it every block linked to it.
  | {
      type: DocumentActionTypes.UPDATE_STYLE;
      payload: { styleId: StyleId; changes: Partial<StyleTypography> };
    }
  | {
      type: DocumentActionTypes.SET_COLUMNS;
      payload: Columns;
    }
  | {
      type: DocumentActionTypes.SET_SHOW_PAGE_NUMBERS;
      payload: boolean;
    }
  // @generated — Clamped by the reducer, so no caller can store 0 or 10000.
  | {
      type: DocumentActionTypes.SET_FIRST_PAGE_NUMBER;
      payload: number;
    }
  // @generated — Undefined clears the page back to white.
  | {
      type: DocumentActionTypes.SET_PAGE_PAPER;
      payload: { pageId: string; paper: BlockColor | undefined };
    };

/** @generated — The payload a given action type carries. */
export type PayloadOf<T extends DocumentActionTypes> =
  Extract<DocumentActions, { type: T }> extends { payload: infer P }
    ? P
    : never;
