import { Document } from "./Document";
import { GlobalMenu } from "./menus/GlobalMenu";

export const App = () => {
  return (
    <div>
      <GlobalMenu />
      <Document />
    </div>
  );
};
