import { DocumentActionTypes, DocumentState, PayloadOf } from "./types";

export const removeComponent = (
  state: DocumentState,
  { pageId, componentId }: PayloadOf<DocumentActionTypes.REMOVE_COMPONENT>
): DocumentState => {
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
};
