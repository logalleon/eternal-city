/**
 * @generated
 * Per-block text alignment. Absent = left, which is what every document
 * written before this field had, so no save needs migrating.
 */
export enum TextAlign {
  Left = "left",
  Center = "center",
  Right = "right",
  /** Full justification: both edges flush, the last line ragged. */
  Justify = "justify",
}

export const isTextAlign = (value: unknown): value is TextAlign =>
  Object.values(TextAlign).includes(value as TextAlign);
