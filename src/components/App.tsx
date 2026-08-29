import { Document } from "./Document";
import { GlobalMenu } from "./menus/GlobalMenu";

export const App = () => {
  return (
    <div>
      <GlobalMenu />
      <div className="app-body">
        <Document />
      </div>
    </div>
  );
};
