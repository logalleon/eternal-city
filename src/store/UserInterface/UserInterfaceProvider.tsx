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

export const UserInterfaceProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(
    UserInterfaceReducer,
    initialUserInterface,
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
