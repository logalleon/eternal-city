/**
 * @generated
 * A grid of plain-text cells. Rows and columns are not stored — they are the
 * shape of `cells`, which validation guarantees is rectangular and at least
 * 1×1. Every other field is optional and absent means the default below, so
 * a save never carries a value the author didn't touch. `cellPadding` is px
 * for the same reason the divider's numbers are: it's chrome-sized in the
 * same unit as font size, not page geometry.
 */
export type TableCells = string[][];

export const DEFAULT_TABLE_ROWS = 3;
export const DEFAULT_TABLE_COLUMNS = 3;
export const DEFAULT_TABLE_CELL_PADDING = 4;
/** body1 at the theme's 16px root — what Body renders at with no override. */
export const DEFAULT_TABLE_FONT_SIZE = 16;

export const MIN_TABLE_ROWS = 1;
export const MAX_TABLE_ROWS = 50;
export const MIN_TABLE_COLUMNS = 1;
export const MAX_TABLE_COLUMNS = 12;
export const MIN_TABLE_CELL_PADDING = 0;
export const MAX_TABLE_CELL_PADDING = 64;

const clampInt = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.round(value)));

export const clampTableRows = (value: number): number =>
  clampInt(value, MIN_TABLE_ROWS, MAX_TABLE_ROWS);

export const clampTableColumns = (value: number): number =>
  clampInt(value, MIN_TABLE_COLUMNS, MAX_TABLE_COLUMNS);

export const clampTableCellPadding = (value: number): number =>
  clampInt(value, MIN_TABLE_CELL_PADDING, MAX_TABLE_CELL_PADDING);

export const tableRows = (cells: TableCells): number => cells.length;
export const tableColumns = (cells: TableCells): number => cells[0].length;

/** Non-empty, rectangular, all strings — the shape every consumer assumes. */
export const isTableCells = (value: unknown): value is TableCells =>
  Array.isArray(value) &&
  value.length >= 1 &&
  Array.isArray(value[0]) &&
  value[0].length >= 1 &&
  value.every(
    (row) =>
      Array.isArray(row) &&
      row.length === value[0].length &&
      row.every((cell) => typeof cell === "string"),
  );
