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
import { inElectron } from "./fileStore";
import { useHydrateDocument } from "./useHydrateDocument";
import type { FC } from "react";

export const DocumentContext =
  createContext<DocumentState>(initialDocumentState);
export const DocumentDispatchContext = createContext<
  Dispatch<DocumentActions | HistoryActions>
>(() => undefined);

export const DocumentProvider: FC<{ children: ReactNode }> = ({ children }) => {
  // Third argument runs once. Under Electron it picks up a save in
  // localStorage on the first render; a browser tab starts from the default
  // and useHydrateDocument swaps in the IndexedDB save before anything is
  // shown. History starts empty either way — undo never crosses a load.
  const [history, dispatch] = useReducer(
    historyReducer,
    initialDocumentState,
    (): DocumentWithHistory => ({
      past: [],
      present: inElectron() ? initializeDocumentState() : initialDocumentState,
      future: [],
    }),
  );
  const hydrated = useHydrateDocument(dispatch);
  return (
    <DocumentContext.Provider value={history.present}>
      <DocumentDispatchContext.Provider value={dispatch}>
        {hydrated ? children : null}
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
