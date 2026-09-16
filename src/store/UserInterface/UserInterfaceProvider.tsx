import {
  createContext,
  Dispatch,
  ReactNode,
  useEffect,
  useReducer,
} from "react";
import {
  UserInterfaceActions,
  UserInterfaceReducer,
  UserInterfaceState,
  initialUserInterface,
} from "./UserInterfaceReducer";
import { loadEditorColors, saveEditorColors } from "./editorStorage";
import type { FC } from "react";

export const UserInterfaceContext =
  createContext<UserInterfaceState>(initialUserInterface);
export const UserInterfaceDispatchContext = createContext<
  Dispatch<UserInterfaceActions>
>(() => undefined);

// @generated — Lazy, like the document's initializer: the saved chrome colors
// land on the first render instead of flashing the defaults and swapping.
const initializeUserInterfaceState = (): UserInterfaceState => ({
  ...initialUserInterface,
  editor: loadEditorColors(),
});

export const UserInterfaceProvider: FC<{
  children: ReactNode;
  /**
   * Overrides the initial state. For the print pipeline, which mounts pages
   * under a fresh provider seeded from the live one but with every authoring
   * affordance turned off.
   */
  initialState?: UserInterfaceState;
}> = ({ children, initialState }) => {
  const [state, dispatch] = useReducer(
    UserInterfaceReducer,
    initialState,
    (seed) => seed ?? initializeUserInterfaceState(),
  );
  // @generated — The one piece of UI state that outlives the session. Writing
  // on every change (rather than from the menu) keeps persistence next to the
  // state it persists. A seeded provider never changes these, so it never writes.
  useEffect(() => {
    if (!initialState) saveEditorColors(state.editor);
  }, [initialState, state.editor]);
  return (
    <UserInterfaceContext.Provider value={state}>
      <UserInterfaceDispatchContext.Provider value={dispatch}>
        {children}
      </UserInterfaceDispatchContext.Provider>
    </UserInterfaceContext.Provider>
  );
};

export function withUserInterfaceProvider<T>(Component: any) {
  return function Provider(props: T) {
    return (
      <UserInterfaceProvider>
        <Component {...props} />
      </UserInterfaceProvider>
    );
  };
}
