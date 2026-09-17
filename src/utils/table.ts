import { TableCells } from "../types";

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
