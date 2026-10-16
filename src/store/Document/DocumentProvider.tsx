import { createContext, Dispatch, ReactNode, useReducer } from "react";
import {
  DocumentActions,
  DocumentState,
  initialDocumentState,
} from "./DocumentReducer";
import {
  DocumentWithHistory,
  HistoryActions,
  historyReducer,
} from "./DocumentHistory";
import { initializeDocumentState } from "./documentStorage";
import type { FC } from "react";

export const DocumentContext =
  createContext<DocumentState>(initialDocumentState);
export const DocumentDispatchContext = createContext<
  Dispatch<DocumentActions | HistoryActions>
>(() => undefined);

export const DocumentProvider: FC<{ children: ReactNode }> = ({ children }) => {
  // Third argument runs once, so a save in localStorage is picked up on the
  // first render rather than flashing a blank zine and swapping it in. History
  // starts empty either way — undo never crosses a load.
  const [history, dispatch] = useReducer(
    historyReducer,
    initialDocumentState,
    (): DocumentWithHistory => ({
      past: [],
      present: initializeDocumentState(),
      future: [],
    }),
  );
  return (
    <DocumentContext.Provider value={history.present}>
      <DocumentDispatchContext.Provider value={dispatch}>
        {children}
      </DocumentDispatchContext.Provider>
    </DocumentContext.Provider>
  );
};

export function withDocumentProvider<T>(Component: any) {
  return function Provider(props: T) {
    return (
      <DocumentProvider>
        <Component {...props} />
      </DocumentProvider>
    );
  };
}
