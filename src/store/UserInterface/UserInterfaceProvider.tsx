import { createContext, Dispatch, ReactNode, useReducer } from "react";
import {
  UserInterfaceActions,
  UserInterfaceReducer,
  UserInterfaceState,
  initialUserInterface,
} from "./UserInterfaceReducer";
import type { FC } from "react";

export const UserInterfaceContext =
  createContext<UserInterfaceState>(initialUserInterface);
export const UserInterfaceDispatchContext = createContext<
  Dispatch<UserInterfaceActions>
>(() => undefined);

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
    initialState ?? initialUserInterface,
  );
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
