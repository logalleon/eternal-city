/**
 * @generated — Text columns on every page. Document state, not UI: the column
 * count changes where the flow breaks, and so what prints.
 */
export enum Columns {
  One = "One",
  Two = "Two",
  Three = "Three",
}

export const isColumns = (value: unknown): value is Columns =>
  Object.values(Columns).includes(value as Columns);
