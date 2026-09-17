import { FC, useContext } from "react";
import { PageSide, Page as PageType, facingPage } from "../../../types";
import { DocumentContext } from "../../../store/Document";
import { impose } from "../../../utils";
import { Page } from "../../Page";
import { geometry, noPreview, sheetPageRule } from "../printHelpers";

/**
 * @generated
 * The half-fold zine, imposed: each sheet face is landscape paper carrying two
 * pages butted at the fold, front face then back, outermost sheet first. Print
 * double-sided, fold the stack in half, staple.
 *
 * A face's two pages are sheet neighbors, not reading neighbors, so `facing`
 * is still the slot partner: that is whose cross-fold art belongs on this
 * page. The half's clip (see _print.scss) keeps an object's own overhang from
 * landing on the sheet neighbor.
 */
const Half: FC<{
  page: PageType;
  side: PageSide.Left | PageSide.Right;
  pages: PageType[];
}> = ({ page, side, pages }) => (
  <div className="print-face__half">
    <Page
      page={page}
      side={side}
      facing={facingPage(pages, page.number - 1)}
      preview={null}
      onPreview={noPreview}
    />
  </div>
);

export const Booklet = () => {
  const { pages, pageSize } = useContext(DocumentContext);
  return (
    <>
      <style>{sheetPageRule(pageSize)}</style>
      {impose(pages).map(({ left, right }) => (
        <div
          key={`${left.id}:${right.id}`}
          className="print-sheet print-face"
          style={geometry(pageSize)}
        >
          <Half page={left} side={PageSide.Left} pages={pages} />
          <Half page={right} side={PageSide.Right} pages={pages} />
        </div>
      ))}
    </>
  );
};
