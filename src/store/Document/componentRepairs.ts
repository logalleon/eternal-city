import {
  Page,
  PageComponent,
  StyleId,
  TextStyle,
  clampDividerPadding,
  clampDividerThickness,
  clampFontSize,
  clampLineHeight,
  clampTableCellPadding,
  clampTableColumns,
  clampTableRows,
  isBlendMode,
  isBlockColor,
  isDividerStyle,
  isImageFilter,
  isTableCells,
  isTextAlign,
  repairColumnWidths,
  tableColumns,
  tableRows,
} from "../../types";
import { resizeCells } from "../../utils";
import {
  Repairs,
  applyRepairs,
  clampOrDrop,
  isString,
  keepIf,
} from "./utils";

type ComponentContext = {
  component: PageComponent;
  styles: Record<StyleId, TextStyle>;
};

const hasOwn = (record: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(record, key);

/**
 * @generated
 * How each optional block field is repaired on load. Two rules cover nearly
 * all of it: a value of the wrong shape is dropped (and the leaf falls back
 * to its default), and a usable number is clamped rather than dropped — a
 * hand-edited save saying 200 shouldn't throw its block away.
 *
 * `font` keeps any string: since system fonts arrived the value is an open
 * set, and a save naming a font this machine doesn't have still loads — it
 * falls through the CSS stack. Colors are stricter, `#rrggbb` only: an
 * unknown family degrades to the next face, but an unparseable color
 * invalidates the whole `sx` rule and the block renders in a color nobody
 * chose. Enum-valued fields drop unknown members to the default.
 */
const COMPONENT_REPAIRS: Repairs<PageComponent, ComponentContext> = {
  // A link to a style that didn't survive is dropped, so a dangling id is
  // never saved. The block keeps the values the style stamped on it, so it
  // still renders as it did. Own keys only: "constructor" is not a style.
  styleId: (value, { styles }) =>
    isString(value) && hasOwn(styles, value) ? value : undefined,
  font: keepIf(isString),
  fontSize: clampOrDrop(clampFontSize),
  lineHeight: clampOrDrop(clampLineHeight),
  color: keepIf(isBlockColor),
  highlight: keepIf(isBlockColor),
  align: keepIf(isTextAlign),
  // Divider
  padding: clampOrDrop(clampDividerPadding),
  thickness: clampOrDrop(clampDividerThickness),
  style: keepIf(isDividerStyle),
  // Table: a grid past the bounds is truncated, never padded —
  // validComponent already refused an empty one on a table, so a malformed
  // grid here can only be a stray field on some other block.
  cells: (value) =>
    isTableCells(value)
      ? resizeCells(
          value,
          clampTableRows(tableRows(value)),
          clampTableColumns(tableColumns(value))
        )
      : undefined,
  // Checked against the clamped column count, so a truncated grid drops
  // widths that no longer fit it.
  columnWidths: (value, { component }) =>
    "cells" in component && isTableCells(component.cells)
      ? repairColumnWidths(
          value,
          clampTableColumns(tableColumns(component.cells))
        )
      : undefined,
  cellPadding: clampOrDrop(clampTableCellPadding),
  borderColor: keepIf(isBlockColor),
  // Image
  filter: keepIf(isImageFilter),
  blend: keepIf(isBlendMode),
  pixelated: keepIf((value) => value === true),
};

/** @generated — An unparseable paper drops to white, like a block's color. */
const PAGE_REPAIRS: Repairs<Page, undefined> = {
  paper: keepIf(isBlockColor),
};

export const repairComponent = (
  component: PageComponent,
  styles: Record<StyleId, TextStyle>
): PageComponent =>
  applyRepairs(component, COMPONENT_REPAIRS, { component, styles });

export const repairPage = (page: Page): Page =>
  applyRepairs(page, PAGE_REPAIRS, undefined);
