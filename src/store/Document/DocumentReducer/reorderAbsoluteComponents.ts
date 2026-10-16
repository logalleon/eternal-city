import { PageComponent } from "../../../types";
import { DocumentActionTypes, DocumentState, PayloadOf } from "./types";

// @generated — Flow components keep their relative order; the absolute
// ones are re-appended in the given order. The length guard rejects a
// stale drop so it can't duplicate or drop objects.
export const reorderAbsoluteComponents = (
  state: DocumentState,
  {
    pageId,
    orderedIds,
  }: PayloadOf<DocumentActionTypes.REORDER_ABSOLUTE_COMPONENTS>
): DocumentState => ({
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
});
