import { Document } from "./Document";
import { PrintDocument } from "./PrintDocument";
import { GlobalMenu } from "./menus/GlobalMenu";

export const App = () => {
  return (
    <div>
      <GlobalMenu />
      <div className="app-body">
        <Document />
      </div>
      {/* The printable twin of the live view, rendered only by the print
          pipeline. See PrintDocument. */}
      <PrintDocument />
    </div>
  );
};
