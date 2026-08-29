import { createContext, Dispatch, ReactNode, useReducer } from "react";
import {
  DocumentActions,
  DocumentReducer,
  DocumentState,
  initialDocumentState,
} from "./DocumentReducer";
import type { FC } from "react";

export const DocumentContext =
  createContext<DocumentState>(initialDocumentState);
export const DocumentDispatchContext = createContext<Dispatch<DocumentActions>>(
  () => undefined,
);

export const DocumentProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(DocumentReducer, initialDocumentState);
  return (
    <DocumentContext.Provider value={state}>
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
