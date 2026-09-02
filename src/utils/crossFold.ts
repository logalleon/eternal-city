import {
  ComponentType,
  PAGE_SPECS,
  PageComponent,
  PageSide,
  PageSize,
} from "../types";
import { cssLengthToIn, imageSizeIn } from "./units";

/**
 * @generated
 * Does this object's box overhang its page's gutter-side trim edge — that is,
 * does it cross the fold onto the facing page?
 *
 * The overhang is the discriminator; there is deliberately no `span` field,
 * which could only ever disagree with the geometry.
 *
 * Best-effort by construction. A right-hand page's gutter is its left trim
 * edge, so the test there is a pure `x < 0` and holds for any object. A
 * left-hand page's gutter is its right trim edge, so the test needs the
 * rendered width, which only an Image carries — absolute *text* running
 * rightward off a left page therefore reports false. Only the object viewer's
 * marker reads this: the cross-fold halves themselves are rendered
 * unconditionally and clipped by CSS, so a false answer here never hides
 * artwork.
 */
export const crossesFold = (
  component: PageComponent,
  pageSize: PageSize,
  side: PageSide.Left | PageSide.Right,
): boolean => {
  const { position } = component;
  if (!position) return false;
  if (side === PageSide.Right) return position.x < 0;
  if (component.componentType !== ComponentType.Image) return false;
  const { w } = imageSizeIn(component.natural, component.scale);
  return position.x + w > cssLengthToIn(PAGE_SPECS[pageSize].width);
};
