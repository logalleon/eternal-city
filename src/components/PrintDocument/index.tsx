import { FC, useContext } from "react";
import {
  Mode,
  PrintLayout,
  UserInterfaceContext,
  UserInterfaceProvider,
  UserInterfaceState,
} from "../../store/UserInterface";
import { Booklet } from "./components/Booklet";
import { SinglePages } from "./components/SinglePages";

/**
 * The printable document. It does not reuse the on-screen Document, which is
 * spread-based, scaled, and dressed in chrome. Consumed by the print pipeline
 * only — Electron's printToPDF, or a browser tab's Save as PDF — via the
 * @media print rules in _print.scss. The export menu picks the layout.
 *
 * Pages render under their own UI provider so no authoring affordance can
 * leak into output: viewing mode, no bleed guides, no selection. Columns pass
 * through from the live state because they change the printed layout.
 */
const LAYOUT: Record<PrintLayout, FC> = {
  [PrintLayout.Booklet]: Booklet,
  [PrintLayout.SinglePages]: SinglePages,
};

export const PrintDocument = () => {
  const ui = useContext<UserInterfaceState>(UserInterfaceContext);
  const printUi: UserInterfaceState = {
    ...ui,
    mode: Mode.ViewingMode,
    showBleed: false,
    selectedComponentId: null,
  };
  const Layout = LAYOUT[ui.printLayout];

  return (
    <div className="print-root">
      {/* @generated — A seeded provider reads its seed once, at mount, so it
          is keyed on the one live setting that changes printed output. */}
      <UserInterfaceProvider key={ui.columns} initialState={printUi}>
        <Layout />
      </UserInterfaceProvider>
    </div>
  );
};
