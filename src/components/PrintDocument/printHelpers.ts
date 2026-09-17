import { CSSProperties } from "react";
import { GesturePreview, PAGE_SPECS, PageSize } from "../../types";
import { sheetWidth } from "../../utils";

/** Same custom properties Spread publishes, so pages print exactly as drawn. */
export const geometry = (pageSize: PageSize): CSSProperties => {
  const { width, height, margin, bleed } = PAGE_SPECS[pageSize];
  return {
    "--page-width": width,
    "--page-height": height,
    "--page-margin": margin,
    "--page-bleed": bleed,
    "--spread-width": `calc(2 * ${width})`,
  } as CSSProperties;
};

/** @page cannot read custom properties, so the paper size is a literal here. */
const pageRule = (width: string, height: string): string =>
  `@page { size: ${width} ${height}; margin: 0; }`;

/** One trim-size page per sheet of paper. */
export const trimPageRule = (pageSize: PageSize): string => {
  const { width, height } = PAGE_SPECS[pageSize];
  return pageRule(width, height);
};

/** @generated — Two pages side by side on landscape paper: a sheet face. */
export const sheetPageRule = (pageSize: PageSize): string => {
  const { width, height } = PAGE_SPECS[pageSize];
  return pageRule(sheetWidth(width), height);
};

/** Print pages never host a gesture. */
export const noPreview = (_preview: GesturePreview | null) => undefined;
