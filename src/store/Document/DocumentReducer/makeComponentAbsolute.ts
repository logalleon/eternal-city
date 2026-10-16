import { DocumentActionTypes, DocumentState, PayloadOf } from "./types";

// @generated — One-way: an absolute object can only be moved (via
// UPDATE_COMPONENT on `position`) or deleted (REMOVE_COMPONENT).
export const makeComponentAbsolute = (
  state: DocumentState,
  payload: PayloadOf<DocumentActionTypes.MAKE_COMPONENT_ABSOLUTE>
): DocumentState => {
  const { pageId, componentId, position } = payload;
  const targetPageId = payload.targetPageId ?? pageId;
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
};
