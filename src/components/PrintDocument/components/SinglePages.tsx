import { useContext } from "react";
import { PageSide, facingPage } from "../../../types";
import { DocumentContext } from "../../../store/Document";
import { Page } from "../../Page";
import { geometry, noPreview, trimPageRule } from "../printHelpers";

/**
 * Every page solo, stacked, unscaled, in slot order — one per sheet of paper
 * at trim size. For a print shop that imposes itself. Each page still carries
 * its reading neighbor's cross-fold half, clipped at its own gutter.
 */
export const SinglePages = () => {
  const { pages, pageSize } = useContext(DocumentContext);
  return (
    <>
      <style>{trimPageRule(pageSize)}</style>
      {pages.map((page, index) => (
        <div key={page.id} className="print-sheet" style={geometry(pageSize)}>
          <Page
            page={page}
            side={PageSide.Solo}
            facing={facingPage(pages, index)}
            preview={null}
            onPreview={noPreview}
          />
        </div>
      ))}
    </>
  );
};
