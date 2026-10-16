import { Document } from "./Document";
import { PrintDocument } from "./PrintDocument";
import { GlobalMenu } from "./menus/GlobalMenu";
import { ReflowProvider } from "./reflow";

export const App = () => {
  return (
    <div>
      <GlobalMenu />
      {/* Reflow wraps both renderings of the pages, so the screen and the
          print twin always agree on which page a block lands on. */}
      <ReflowProvider>
        <div className="app-body">
          <Document />
        </div>
        {/* The printable twin of the live view, rendered only by the print
            pipeline. See PrintDocument. */}
        <PrintDocument />
      </ReflowProvider>
    </div>
  );
};
