import { v4 } from "uuid";
import {
  AbsolutePosition,
  PAGES_PER_SHEET,
  Page,
  PageComponent,
  PageSize,
} from "../../types";

export type DocumentState = {
  numberOfPages: number;
  // One size for the whole zine — imposition math assumes uniform pages.
  pageSize: PageSize;
  pages: Page[];
};

export enum DocumentActionTypes {
  ADD_PAGES = "ADD_PAGES",
  REMOVE_PAGES = "REMOVE_PAGES",
  SET_PAGE_SIZE = "SET_PAGE_SIZE",
  ADD_COMPONENT = "ADD_COMPONENT",
  UPDATE_COMPONENT = "UPDATE_COMPONENT",
  REMOVE_COMPONENT = "REMOVE_COMPONENT",
  MAKE_COMPONENT_ABSOLUTE = "MAKE_COMPONENT_ABSOLUTE",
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
        position: AbsolutePosition;
      };
    };

/** One folded sheet's worth of blank pages. */
const blankSheet = (): Omit<Page, "number">[] =>
  Array.from({ length: PAGES_PER_SHEET }, () => ({
    id: v4(),
    components: [],
  }));

/** Keep page.number sequential after inserts/removals. */
const renumber = (pages: Omit<Page, "number">[]): Page[] =>
  pages.map((page, i) => ({ ...page, number: i + 1 }));

// The smallest zine: a single sheet folded once, giving a back cover, a front
// cover, and two interior pages.
export const initialDocumentState: DocumentState = {
  numberOfPages: PAGES_PER_SHEET,
  pageSize: PageSize.Letter,
  pages: renumber(blankSheet()),
};

export const DocumentReducer = (
  state: DocumentState,
  action: DocumentActions,
): DocumentState => {
  switch (action.type) {
    // New slots always land at the end, so the covers stay put at slots 1-2.
    case DocumentActionTypes.ADD_PAGES: {
      const pages = renumber([...state.pages, ...blankSheet()]);
      return { ...state, pages, numberOfPages: pages.length };
    }
    // Trims the last sheet. Refuses to go below one sheet, which is what makes
    // the covers structurally undeletable.
    case DocumentActionTypes.REMOVE_PAGES: {
      if (state.pages.length <= PAGES_PER_SHEET) return state;
      const pages = renumber(state.pages.slice(0, -PAGES_PER_SHEET));
      return { ...state, pages, numberOfPages: pages.length };
    }
    case DocumentActionTypes.SET_PAGE_SIZE: {
      return { ...state, pageSize: action.payload };
    }
    case DocumentActionTypes.ADD_COMPONENT: {
      const { pageId, component, afterComponentId } = action.payload;
      return {
        ...state,
        pages: state.pages.map((page) => {
          if (page.id !== pageId) return page;
          const at = afterComponentId
            ? page.components.findIndex((c) => c.id === afterComponentId) + 1
            : 0;
          const components = [...page.components];
          components.splice(at, 0, component);
          return {
            ...page,
            components: components.map((c, i) => ({ ...c, index: i })),
          };
        }),
      };
    }
    case DocumentActionTypes.UPDATE_COMPONENT: {
      const { pageId, componentId, changes } = action.payload;
      return {
        ...state,
        pages: state.pages.map((page) =>
          page.id === pageId
            ? {
                ...page,
                components: page.components.map((component) =>
                  component.id === componentId
                    ? ({ ...component, ...changes } as PageComponent)
                    : component,
                ),
              }
            : page,
        ),
      };
    }
    case DocumentActionTypes.REMOVE_COMPONENT: {
      const { pageId, componentId } = action.payload;
      return {
        ...state,
        pages: state.pages.map((page) =>
          page.id === pageId
            ? {
                ...page,
                components: page.components.filter(
                  (component) => component.id !== componentId,
                ),
              }
            : page,
        ),
      };
    }
    case DocumentActionTypes.MAKE_COMPONENT_ABSOLUTE: {
      // @generated — One-way: an absolute object can only be moved (via
      // UPDATE_COMPONENT on `position`) or deleted (REMOVE_COMPONENT).
      const { pageId, componentId, position } = action.payload;
      return {
        ...state,
        pages: state.pages.map((page) =>
          page.id === pageId
            ? {
                ...page,
                components: page.components.map((component) =>
                  component.id === componentId
                    ? { ...component, editing: false, position }
                    : component,
                ),
              }
            : page,
        ),
      };
    }
    default:
      return state;
  }
};
