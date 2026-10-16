import { v4 } from "uuid";
import {
  AbsolutePosition,
  BlockFont,
  ComponentType,
  Font,
  PAGES_PER_SHEET,
  PAGE_SPECS,
  Page,
  PageComponent,
  PageSize,
  StyleId,
  StyleTypography,
  TextStyle,
} from "../../types";
import { cssLengthToIn } from "../../utils";
import {
  clearComponentStyle,
  createStyle,
  setComponentStyle,
  updateStyle,
} from "./styleReducers";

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
  newBlockFont: Font.Souvenir,
  styles: {},
  pages: renumber(blankSheet()),
};

export const DocumentReducer = (
  state: DocumentState,
  action: DocumentActions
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
    // @generated — Absolute placement is inches from trim, so the paper can't
    // change size without carrying it: an object would otherwise keep its old
    // offset on smaller paper and land off the page, and a cross-fold object
    // would lose the fold it was straddling. Scaled by the ratio, which holds
    // every object in the same relative spot. An image's `scale` rides the
    // width ratio too, so art keeps its proportion of the page — and so a
    // spanning image is still spanning afterwards.
    case DocumentActionTypes.SET_PAGE_SIZE: {
      const from = PAGE_SPECS[state.pageSize];
      const to = PAGE_SPECS[action.payload];
      const kx = cssLengthToIn(to.width) / cssLengthToIn(from.width);
      const ky = cssLengthToIn(to.height) / cssLengthToIn(from.height);
      return {
        ...state,
        pageSize: action.payload,
        pages: state.pages.map((page) => ({
          ...page,
          components: page.components.map((component) => {
            if (component.position === undefined) return component;
            const moved = {
              ...component,
              position: {
                x: component.position.x * kx,
                y: component.position.y * ky,
              },
            };
            return moved.componentType === ComponentType.Image
              ? { ...moved, scale: (moved.scale ?? 1) * kx }
              : moved;
          }),
        })),
      };
    }
    // @generated — Deliberately does NOT map over pages, unlike SET_PAGE_SIZE
    // directly above. Page size carries an invariant: positions are inches from
    // trim and go stale when the paper changes, so existing content has to
    // move. A font carries no invariant — nothing breaks by leaving it — and
    // each block's font is a choice its author made, so re-fonting them here
    // would silently throw that away. This only seeds the next insert.
    case DocumentActionTypes.SET_NEW_BLOCK_FONT: {
      return { ...state, newBlockFont: action.payload };
    }
    // @generated — Like SET_NEW_BLOCK_FONT above: seeds only the next insert,
    // never touches existing blocks.
    case DocumentActionTypes.SET_NEW_BLOCK_FONT_SIZE: {
      return { ...state, newBlockFontSize: action.payload };
    }
    // @generated — Append on star so the list keeps the order the author
    // built it in; filter on unstar. Never touches newBlockFont or any block.
    case DocumentActionTypes.TOGGLE_FAVORITE_FONT: {
      const favorites = state.favoriteFonts ?? [];
      const favoriteFonts = favorites.includes(action.payload)
        ? favorites.filter((font) => font !== action.payload)
        : [...favorites, action.payload];
      return { ...state, favoriteFonts };
    }
    case DocumentActionTypes.LOAD_DOCUMENT: {
      return action.payload;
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
      // @generated — A locked object refuses to be moved or resized, the same
      // way it refuses deletion below and for the same reason: re-placing art
      // by eye is the slow thing to redo. Narrow on purpose — only placement
      // is frozen, so the object can still be re-inked, re-fonted, and above
      // all unlocked, which is itself an UPDATE_COMPONENT. Refusing returns
      // the same state, so it burns no undo step.
      if ("position" in changes || "scale" in changes) {
        const pinned = state.pages
          .find((page) => page.id === pageId)
          ?.components.find((component) => component.id === componentId);
        if (pinned?.locked) return state;
      }
      return {
        ...state,
        pages: state.pages.map((page) =>
          page.id === pageId
            ? {
                ...page,
                components: page.components.map((component) =>
                  component.id === componentId
                    ? ({ ...component, ...changes } as PageComponent)
                    : component
                ),
              }
            : page
        ),
      };
    }
    case DocumentActionTypes.REMOVE_COMPONENT: {
      const { pageId, componentId } = action.payload;
      // A locked object refuses deletion. Guarded here rather than in the
      // UI so no delete path can bypass it, and a refused removal returns
      // the same state, so it burns no undo step either.
      const doomed = state.pages
        .find((page) => page.id === pageId)
        ?.components.find((component) => component.id === componentId);
      if (doomed?.locked) return state;
      return {
        ...state,
        pages: state.pages.map((page) =>
          page.id === pageId
            ? {
                ...page,
                components: page.components.filter(
                  (component) => component.id !== componentId
                ),
              }
            : page
        ),
      };
    }
    case DocumentActionTypes.MAKE_COMPONENT_ABSOLUTE: {
      // @generated — One-way: an absolute object can only be moved (via
      // UPDATE_COMPONENT on `position`) or deleted (REMOVE_COMPONENT).
      const { pageId, componentId, position } = action.payload;
      const targetPageId = action.payload.targetPageId ?? pageId;
      if (targetPageId === pageId) {
        return {
          ...state,
          pages: state.pages.map((page) =>
            page.id === pageId
              ? {
                  ...page,
                  components: page.components.map((component) =>
                    component.id === componentId
                      ? { ...component, editing: false, position }
                      : component
                  ),
                }
              : page
          ),
        };
      }
      // @generated — Reflow displayed the block forward of its owner, so
      // pinning it in place means moving it to the page it is shown on:
      // absolute positions are inches from that page's trim corner. Appended,
      // which is also where REORDER_ABSOLUTE_COMPONENTS keeps the top layer.
      const moved = state.pages
        .find((page) => page.id === pageId)
        ?.components.find((component) => component.id === componentId);
      if (moved === undefined) return state;
      const placed = { ...moved, editing: false, position };
      return {
        ...state,
        pages: state.pages.map((page) => {
          if (page.id === pageId) {
            return {
              ...page,
              components: page.components
                .filter((component) => component.id !== componentId)
                .map((component, i) => ({ ...component, index: i })),
            };
          }
          if (page.id === targetPageId) {
            return {
              ...page,
              components: [...page.components, placed].map((component, i) => ({
                ...component,
                index: i,
              })),
            };
          }
          return page;
        }),
      };
    }
    case DocumentActionTypes.REORDER_ABSOLUTE_COMPONENTS: {
      // @generated — Flow components keep their relative order; the absolute
      // ones are re-appended in the given order. The length guard rejects a
      // stale drop so it can't duplicate or drop objects.
      const { pageId, orderedIds } = action.payload;
      return {
        ...state,
        pages: state.pages.map((page) => {
          if (page.id !== pageId) return page;
          const flow = page.components.filter(
            (component) => component.position === undefined
          );
          const absolute = orderedIds
            .map((id) =>
              page.components.find(
                (component) =>
                  component.id === id && component.position !== undefined
              )
            )
            .filter(
              (component): component is PageComponent => component !== undefined
            );
          if (absolute.length !== page.components.length - flow.length) {
            return page;
          }
          const components = [...flow, ...absolute].map((component, i) => ({
            ...component,
            index: i,
          }));
          return { ...page, components };
        }),
      };
    }
    case DocumentActionTypes.CREATE_STYLE:
      return createStyle(state, action.payload);
    case DocumentActionTypes.SET_COMPONENT_STYLE:
      return setComponentStyle(state, action.payload);
    case DocumentActionTypes.CLEAR_COMPONENT_STYLE:
      return clearComponentStyle(state, action.payload);
    case DocumentActionTypes.UPDATE_STYLE:
      return updateStyle(state, action.payload);
    default:
      return state;
  }
};
