import { DocumentActionTypes, DocumentState, PayloadOf } from "./types";

export const addComponent = (
  state: DocumentState,
  {
    pageId,
    component,
    afterComponentId,
  }: PayloadOf<DocumentActionTypes.ADD_COMPONENT>
): DocumentState => ({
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
});
