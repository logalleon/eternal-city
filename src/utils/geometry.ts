import { CSSProperties } from "react";
import { PAGE_SPECS, PageSize } from "../types";

/**
 * @generated
 * The --page-* custom properties a page box reads its geometry from, published
 * once per surface: Spread for the screen, printHelpers for the print twin,
 * and the reflow measurer for its hidden page. One source, so a page always
 * measures the same wherever it is rendered.
 */
export const pageGeometry = (pageSize: PageSize): CSSProperties => {
  const { width, height, margin, bleed } = PAGE_SPECS[pageSize];
  return {
    "--page-width": width,
    "--page-height": height,
    "--page-margin": margin,
    "--page-bleed": bleed,
    "--spread-width": `calc(2 * ${width})`,
  } as CSSProperties;
};
