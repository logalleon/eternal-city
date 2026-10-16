import { PageComponent } from "../../../types";
import { DocumentActionTypes, DocumentState, PayloadOf } from "./types";

export const updateComponent = (
  state: DocumentState,
  {
    pageId,
    componentId,
    changes,
  }: PayloadOf<DocumentActionTypes.UPDATE_COMPONENT>
): DocumentState => {
  // @generated — A locked object refuses to be moved or resized, the same
  // way it refuses deletion in removeComponent and for the same reason:
  // re-placing art by eye is the slow thing to redo. Narrow on purpose — only
  // placement is frozen, so the object can still be re-inked, re-fonted, and
  // above all unlocked, which is itself an UPDATE_COMPONENT. Refusing returns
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
};
