import {
  AbsolutePosition,
  ComponentType,
  NaturalSize,
  PAGE_SPECS,
  PageComponent,
  PageSize,
} from "../types";
import { cssLengthToIn, imageSizeIn, pxToInches } from "./units";

export enum Axis {
  Horizontal = "Horizontal",
  Vertical = "Vertical",
}

/**
 * @generated
 * An absolute object's printed size in inches. An image's size is derivable
 * from what it stores; a text block's is whatever the leaf rendered, so it is
 * measured off the element and undone of the view scale. Null element = a
 * point, which centers the object's top-left corner rather than nothing.
 */
export const objectSizeIn = (
  component: PageComponent,
  element: HTMLElement | null
): NaturalSize => {
  if (component.componentType === ComponentType.Image) {
    return imageSizeIn(component.natural, component.scale);
  }
  const rect = element?.getBoundingClientRect();
  return rect
    ? { w: pxToInches(rect.width), h: pxToInches(rect.height) }
    : { w: 0, h: 0 };
};

/**
 * @generated
 * Center an object on its own page along one axis, leaving the other where it
 * is. An object wider than the page centers to overspill both trim edges
 * equally, which is what the cutting crop expects. Always satisfies
 * AbsoluteBlock's MIN_ON_PAGE clamp, so no second pass is needed.
 */
export const centeredPosition = (
  position: AbsolutePosition,
  size: NaturalSize,
  pageSize: PageSize,
  axis: Axis
): AbsolutePosition => {
  const spec = PAGE_SPECS[pageSize];
  return axis === Axis.Horizontal
    ? { ...position, x: (cssLengthToIn(spec.width) - size.w) / 2 }
    : { ...position, y: (cssLengthToIn(spec.height) - size.h) / 2 };
};
