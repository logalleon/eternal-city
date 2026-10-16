import { ComponentType, PAGE_SPECS, PageSize } from "../../../types";
import { cssLengthToIn } from "../../../utils";
import { DocumentState } from "./types";

// @generated — Absolute placement is inches from trim, so the paper can't
// change size without carrying it: an object would otherwise keep its old
// offset on smaller paper and land off the page, and a cross-fold object
// would lose the fold it was straddling. Scaled by the ratio, which holds
// every object in the same relative spot. An image's `scale` rides the
// width ratio too, so art keeps its proportion of the page — and so a
// spanning image is still spanning afterwards.
export const setPageSize = (
  state: DocumentState,
  pageSize: PageSize
): DocumentState => {
  const from = PAGE_SPECS[state.pageSize];
  const to = PAGE_SPECS[pageSize];
  const kx = cssLengthToIn(to.width) / cssLengthToIn(from.width);
  const ky = cssLengthToIn(to.height) / cssLengthToIn(from.height);
  return {
    ...state,
    pageSize,
    pages: state.pages.map((page) => ({
      ...page,
      components: page.components.map((component) => {
        if (component.position === undefined) return component;
        const moved = {
          ...component,
          position: {
            x: component.position.x * kx,
            y: component.position.y * ky,
          },
        };
        return moved.componentType === ComponentType.Image
          ? { ...moved, scale: (moved.scale ?? 1) * kx }
          : moved;
      }),
    })),
  };
};
