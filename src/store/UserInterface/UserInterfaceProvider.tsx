import { createContext, ReactNode, useReducer } from "react";
import {
  UserInterfaceReducer,
  initialUserInterface,
} from "./UserInterfaceReducer";
import type { FC } from "react";

export let UserInterfaceContext;
export let UserInterfaceDispatchContext;

export const UserInterfaceProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  UserInterfaceContext = createContext(initialUserInterface);
  UserInterfaceDispatchContext = createContext(UserInterfaceReducer);
  const [state, dispatch] = useReducer(
    UserInterfaceReducer,
    initialUserInterface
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
