import { FC } from "react";
import { PageSide } from "../types";

/**
 * A page standing alone owns its whole trim edge, so it draws its own bleed
 * rule. A page facing another does not: the pair is continuous paper and the
 * bleed rule belongs to the spread (see SpreadGuides).
 */
const DRAWS_BLEED: Record<PageSide, boolean> = {
  [PageSide.Left]: false,
  [PageSide.Right]: false,
  [PageSide.Solo]: true,
};

/**
 * Print guides overlaid on a page. The page's own hairline border is the trim
 * edge, so this draws the two rules you can't otherwise see:
 *
 *   bleed — outside trim; background art must reach this line to survive the cut
 *   safe  — inside trim at the content margin; text past it risks being lost
 *
 * Purely an authoring aid. Non-interactive, and it must never print.
 */
export const PageGuides: FC<{ side: PageSide }> = ({ side }) => (
  <div className="page-guides" aria-hidden="true">
    {DRAWS_BLEED[side] && <span className="page-guides__bleed" />}
    <span className="page-guides__safe" />
  </div>
);
