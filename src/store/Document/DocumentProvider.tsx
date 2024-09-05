import { createContext, ReactNode, useReducer } from "react";
import { DocumentReducer, initialDocumentState } from "./DocumentReducer";
import type { FC } from "react";

export let DocumentContext;
export let DocumentDispatchContext;

export const DocumentProvider: FC<{ children: ReactNode }> = ({ children }) => {
  DocumentContext = createContext(initialDocumentState);
  DocumentDispatchContext = createContext(DocumentReducer);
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
