/**
 * Guides that belong to the spread rather than to either page.
 *
 * In side-by-side view the two pages are one continuous surface, so the bleed
 * rule wraps the whole spread — drawing it per page would put a false trim edge
 * down the middle. The fold rule marks the gutter, which art may cross but text
 * should stay clear of.
 *
 * Screen-only, like PageGuides. It must never print.
 */
export const SpreadGuides = () => (
  <div className="spread-guides" aria-hidden="true">
    <span className="spread-guides__bleed" />
    <span className="spread-guides__fold" />
  </div>
);
