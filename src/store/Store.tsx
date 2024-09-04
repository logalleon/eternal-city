import type { FC, PropsWithChildren } from "react";
import { withUserInterfaceProvider } from "./UserInterface";

export const Store: FC<PropsWithChildren> = withUserInterfaceProvider(({ children }) => {
  return <>{children}</>;
})