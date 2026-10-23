import { FC, useContext, useState } from "react";
import {
  GesturePreview,
  PageSide,
  Page as PageType,
  facingPage,
} from "../types";
import { DocumentContext } from "../store/Document";
import {
  UserInterfaceContext,
  UserInterfaceState,
} from "../store/UserInterface";
import { pageGeometry } from "../utils";
import { Page } from "./Page";
import { SpreadGuides } from "./SpreadGuides";

/**
 * @generated
 * One side of one printed sheet: two pages butted at the fold on landscape
 * paper, exactly as the booklet export imposes them. Shared by the on-screen
 * sheet view and the print Booklet, so what the author proofs is what prints.
 *
 * A face's two pages are sheet neighbors, not reading neighbors, so `facing`
 * is still the slot partner: that is whose cross-fold art belongs on this
 * page. Each half clips to its own page box (see _sheet.scss) — the paper is
 * the trim, so nothing is lost — which keeps an object's own overhang off its
 * sheet neighbor; its reading neighbor draws that overhang itself, through its
 * cross-fold layer, on whatever face it lands.
 *
 * Like Spread, this is where an in-flight gesture lives. Only the centre
 * spread's halves are reading partners, so elsewhere a drag previews on the
 * owner alone and the mirror half catches up on commit.
 */
export const SheetFace: FC<{
  left: PageType;
  right: PageType;
  className?: string;
}> = ({ left, right, className = "" }) => {
  const { pages, pageSize } = useContext(DocumentContext);
  const { showBleed } = useContext<UserInterfaceState>(UserInterfaceContext);
  const [preview, setPreview] = useState<GesturePreview | null>(null);

  const half = (page: PageType, side: PageSide.Left | PageSide.Right) => (
    <div className="sheet-face__half">
      <Page
        page={page}
        side={side}
        facing={facingPage(pages, page.number - 1)}
        preview={preview}
        onPreview={setPreview}
      />
    </div>
  );

  return (
    <div className={`sheet-face ${className}`} style={pageGeometry(pageSize)}>
      {half(left, PageSide.Left)}
      {half(right, PageSide.Right)}
      {showBleed && <SpreadGuides />}
    </div>
  );
};
