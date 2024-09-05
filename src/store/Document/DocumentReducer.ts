import { Page } from "../../types";

export type DocumentState = {
  numberOfPages: number;
  pages: Page[];
};

export enum DocumentActionTypes {
  ADD_PAGE = "ADD_PAGE",
  REMOVE_PAGE = "REMOVE_PAGE",
}

export type DocumentActions =
  | {
      type: DocumentActionTypes.ADD_PAGE;
      payload: Page;
    }
  | {
      type: DocumentActionTypes.REMOVE_PAGE;
      payload: string;
    };

export const initialDocumentState: DocumentState = {
  numberOfPages: 1,
  pages: [
    {
      id: "1",
      number: 1,
      components: [],
    },
  ],
};
export const DocumentReducer = (
  state: DocumentState,
  action: DocumentActions
): DocumentState => {
  const { type, payload } = action;
  switch (type) {
    case DocumentActionTypes.ADD_PAGE:
      return {
        ...state,
        pages: [...state.pages, payload],
        numberOfPages: state.numberOfPages + 1,
      };
    case DocumentActionTypes.REMOVE_PAGE:
      return {
        ...state,
        pages: state.pages.filter((page) => page.id !== payload),
        numberOfPages: state.numberOfPages - 1,
      };
    default:
      return state;
  }
};
