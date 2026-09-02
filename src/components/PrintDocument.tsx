import { CSSProperties, Fragment, useContext } from "react";
import {
  GesturePreview,
  PAGE_SPECS,
  Page as PageType,
  PageSide,
  PageSize,
} from "../types";
import { DocumentContext, DocumentState } from "../store/Document";
import {
  Mode,
  UserInterfaceContext,
  UserInterfaceProvider,
  UserInterfaceState,
} from "../store/UserInterface";
import { Page } from "./Page";

/**
 * The printable document: every page solo, stacked, unscaled, in slot order.
 * It does not reuse the on-screen Document, which is spread-based, scaled, and
 * dressed in chrome. Consumed by the print pipeline only — Electron's
 * printToPDF, or a browser tab's Save as PDF — via the @media print rules in
 * _print.scss.
 *
 * Pages render under their own UI provider so no authoring affordance can
 * leak into output: viewing mode, no bleed guides, no selection. Columns pass
 * through from the live state because they change the printed layout.
 */

/** The other page of the facing pair, in slot order. See "The page model". */
const facingPage = (pages: PageType[], index: number): PageType | undefined =>
  pages[index % 2 === 0 ? index + 1 : index - 1];

const noop = (_preview: GesturePreview | null) => undefined;

const geometry = (pageSize: PageSize): CSSProperties => {
  const { width, height, margin, bleed } = PAGE_SPECS[pageSize];
  return {
    "--page-width": width,
    "--page-height": height,
    "--page-margin": margin,
    "--page-bleed": bleed,
    "--spread-width": `calc(2 * ${width})`,
  } as CSSProperties;
};

/** @page cannot read custom properties, so the paper size is a literal here. */
const pageRule = (pageSize: PageSize): string => {
  const { width, height } = PAGE_SPECS[pageSize];
  return `@page { size: ${width} ${height}; margin: 0; }`;
};

export const PrintDocument = () => {
  const { pages, pageSize } = useContext<DocumentState>(DocumentContext);
  const ui = useContext<UserInterfaceState>(UserInterfaceContext);
  const printUi: UserInterfaceState = {
    ...ui,
    mode: Mode.ViewingMode,
    showBleed: false,
    selectedComponentId: null,
  };

  return (
    <div className="print-root">
      <style>{pageRule(pageSize)}</style>
      <UserInterfaceProvider initialState={printUi}>
        {pages.map((page, index) => (
          <Fragment key={page.id}>
            <div className="print-sheet" style={geometry(pageSize)}>
              <Page
                page={page}
                side={PageSide.Solo}
                facing={facingPage(pages, index)}
                preview={null}
                onPreview={noop}
              />
            </div>
          </Fragment>
        ))}
      </UserInterfaceProvider>
    </div>
  );
};