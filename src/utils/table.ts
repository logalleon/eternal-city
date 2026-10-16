import {
  MIN_TABLE_COLUMN_WIDTH,
  TableCells,
  TableColumnWidths,
} from "../types";

/** @generated — Zero-based row and column of one cell. */
export type CellAddress = { row: number; column: number };

export const blankCells = (rows: number, columns: number): TableCells =>
  Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () => ""),
  );

/**
 * @generated — Pads new cells with "" and truncates removed ones. Identity
 * when the shape is unchanged, so a no-op commit doesn't burn an undo step.
 */
export const resizeCells = (
  cells: TableCells,
  rows: number,
  columns: number,
): TableCells =>
  cells.length === rows && cells[0].length === columns
    ? cells
    : Array.from({ length: rows }, (_, r) =>
        Array.from({ length: columns }, (_, c) => cells[r]?.[c] ?? ""),
      );

export const cellAt = (
  cells: TableCells,
  { row, column }: CellAddress,
): string => cells[row][column];

export const setCell = (
  cells: TableCells,
  { row, column }: CellAddress,
  text: string,
): TableCells =>
  cells.map((r, ri) =>
    ri === row ? r.map((c, ci) => (ci === column ? text : c)) : r,
  );

/** @generated — Row-major neighbour for Tab / Shift+Tab; null past either end. */
export const stepCell = (
  cells: TableCells,
  { row, column }: CellAddress,
  delta: 1 | -1,
): CellAddress | null => {
  const columns = cells[0].length;
  const index = row * columns + column + delta;
  if (index < 0 || index >= cells.length * columns) return null;
  return { row: Math.floor(index / columns), column: index % columns };
};

const equalColumnWidths = (columns: number): TableColumnWidths =>
  Array.from({ length: columns }, () => 1 / columns);

/**
 * @generated — The shares to render with. Stored widths that don't match the
 * grid fall back to equal, so a stale array can never misplace a column.
 */
export const resolveColumnWidths = (
  widths: TableColumnWidths | undefined,
  columns: number,
): TableColumnWidths =>
  widths?.length === columns ? widths : equalColumnWidths(columns);

/**
 * @generated — Carries dragged widths through a column-count change. Removed
 * columns hand their share back proportionally; an added column takes an
 * equal share and the rest shrink to make room. Undefined stays undefined —
 * equal columns need no bookkeeping — and so does any result that would
 * squeeze a column under the minimum.
 */
export const resizeColumnWidths = (
  widths: TableColumnWidths | undefined,
  columns: number,
): TableColumnWidths | undefined => {
  if (widths === undefined || widths.length === columns) return widths;
  const kept = widths.slice(0, columns);
  const added = columns - kept.length;
  const keptTotal = kept.reduce((sum, w) => sum + w, 0);
  const keptShare = 1 - added / columns;
  const next = [
    ...kept.map((w) => (w / keptTotal) * keptShare),
    ...Array.from({ length: Math.max(0, added) }, () => 1 / columns),
  ];
  return next.every((w) => w >= MIN_TABLE_COLUMN_WIDTH) ? next : undefined;
};

/**
 * @generated — Moves the bar right of column `index` by `delta` (a share of
 * the table's width). Only the two columns touching the bar change, so every
 * other bar stays where the author left it, and the pair's total is preserved
 * exactly — the right column is the remainder, not a second rounding.
 */
export const moveColumnBoundary = (
  widths: TableColumnWidths,
  index: number,
  delta: number,
): TableColumnWidths => {
  const pair = widths[index] + widths[index + 1];
  // Rounded before the clamp, so rounding can never undercut the minimum.
  const target = Math.round((widths[index] + delta) * 1000) / 1000;
  const left = Math.min(
    pair - MIN_TABLE_COLUMN_WIDTH,
    Math.max(MIN_TABLE_COLUMN_WIDTH, target),
  );
  return widths.map((w, i) =>
    i === index ? left : i === index + 1 ? pair - left : w,
  );
};

/** @generated — Each interior bar's offset from the left edge, as a share. */
export const columnBoundaries = (widths: TableColumnWidths): number[] =>
  widths.slice(0, -1).map((_, i) =>
    widths.slice(0, i + 1).reduce((sum, w) => sum + w, 0),
  );
