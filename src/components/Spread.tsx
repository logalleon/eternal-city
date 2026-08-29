import { CSSProperties, FC, useContext } from "react";
import { PAGE_SPECS, PageSide, PageSize, Page as PageType } from "../types";
import { Page } from "./Page";
import { SpreadGuides } from "./SpreadGuides";
import { DocumentContext } from "../store/Document";
import {
  PageView,
  UserInterfaceContext,
  UserInterfaceState,
} from "../store/UserInterface";

/**
 * Geometry is published once per spread rather than once per page, so both
 * facing pages, their footers, and the spread-level guides all read the same
 * source of truth. `--spread-width` is exact: in side-by-side view the pages
 * butt at the gutter with no gap, which is what lets cross-fold art span them.
 */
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

const SPREAD_CLASS: Record<PageView, string> = {
  [PageView.Single]: "spread--stacked",
  [PageView.SideBySide]: "spread--side-by-side",
};

/** Slot 1 of a spread faces left, slot 2 faces right. Stacked has no gutter. */
const sideFor = (pageView: PageView, index: number): PageSide => {
  if (pageView === PageView.Single) return PageSide.Solo;
  return index % 2 === 0 ? PageSide.Left : PageSide.Right;
};

/**
 * Two facing pages as one surface.
 *
 * This is the rendering unit in both views — stacked view is the same element
 * with a column flex direction — so the positioning context that cross-fold
 * images and text will need is always present in the DOM.
 */
export const Spread: FC<{ pages: PageType[] }> = ({ pages }) => {
  const { pageView, showBleed } = useContext<UserInterfaceState>(
    UserInterfaceContext,
  );
  const { pageSize } = useContext(DocumentContext);
  const sideBySide = pageView === PageView.SideBySide;

  return (
    <div
      className={`spread ${SPREAD_CLASS[pageView]}`}
      style={geometry(pageSize)}
    >
      {pages.map((page, index) => (
        <Page key={page.id} page={page} side={sideFor(pageView, index)} />
      ))}
      {showBleed && sideBySide && <SpreadGuides />}
    </div>
  );
};
