import type { FC, PropsWithChildren } from "react";
import { withUserInterfaceProvider } from "./UserInterface";
import { withDocumentProvider } from "./Document";

export const Store: FC<PropsWithChildren> = withDocumentProvider(
  withUserInterfaceProvider(({ children }) => {
    return <>{children}</>;
  })
);
