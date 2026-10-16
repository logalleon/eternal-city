import { CSSProperties, FC } from "react";
import { PageComponent, PageSide } from "../types";
import { blendOf } from "../utils";
import { renderLeaf } from "./renderLeaf";

/**
 * @generated
 * The facing page's half of an object that crosses the fold.
 *
 * Inert by construction — no handlers, no state, no selection. The object
 * belongs to the other page of the pair and is reached, moved and deleted
 * there; this is a second rendering of it, not a second object. There is no
 * page-to-page reference in the model: the half is derived at render time from
 * the sibling page's own components.
 *
 * It is positioned in *this* page's coordinate space, one page width away, so
 * the two halves line up in side-by-side view while each page still carries its
 * own half in stacked view and at print — which is what imposition needs, since
 * most reading spreads print on two different sheet faces.
 *
 * Whether it is visible at all is decided by `.page-crossfold`'s clip, not
 * here: an object that does not actually reach the fold lands entirely outside
 * the clip box. That is why nothing in JS needs to know the object's rendered
 * width to decide whether to draw a half.
 */
export const CrossFoldBlock: FC<{
  component: PageComponent;
  /** Which side the *owning* page sits on; this page is its mirror. */
  ownerSide: PageSide.Left | PageSide.Right;
  /** The owner's z-level among its own absolute objects, so their order holds. */
  zIndex: number;
}> = ({ component, ownerSide, zIndex }) => {
  const { x, y } = component.position ?? { x: 0, y: 0 };
  // The owner sits to my right, so its origin is one page further along than
  // mine and its coordinates shift forward to land in my space — and the
  // reverse when it sits to my left.
  const shift = ownerSide === PageSide.Right ? "+" : "-";

  return (
    <div
      className="page-crossfold__block"
      style={
        {
          left: `calc(${x}in ${shift} var(--page-width))`,
          top: `${y}in`,
          zIndex,
          // @generated — Same as AbsoluteBlock: the box is the stacking context.
          mixBlendMode: blendOf(component),
        } as CSSProperties
      }
    >
      {renderLeaf(component)}
    </div>
  );
};
