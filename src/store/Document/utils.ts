import {
  BlockFont,
  StyleId,
  TextStyle,
  clampFontSize,
  clampLineHeight,
  isBlockColor,
  isTextAlign,
} from "../../types";

/**
 * @generated — Small validators and repairs used by documentStorage's parse.
 * Each judges one value; the document-level decisions stay in parse.
 */

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const validPosition = (value: unknown): boolean =>
  isRecord(value) &&
  Number.isFinite(value.x as number) &&
  Number.isFinite(value.y as number);

// @generated — Any family string is a legal favorite, for the same reason any
// string is a legal newBlockFont: system faces are an open set.
export const validFavoriteFonts = (value: unknown): value is BlockFont[] =>
  Array.isArray(value) && value.every((font) => typeof font === "string");

export const clampedPx = (
  value: unknown,
  clamp: (n: number) => number
): number | undefined =>
  typeof value === "number" && Number.isFinite(value)
    ? clamp(value)
    : undefined;


/**
 * @generated — Styles are repaired entry by entry, like normalize() repairs a
 * block, rather than rejecting the document: a style with a bad color loses
 * the color, a style with no usable id or name is dropped. Only a `styles`
 * that isn't a record at all is corrupt.
 */
export const repairStyle = (value: unknown): TextStyle | null => {
  if (!isRecord(value)) return null;
  const { id, name, font, fontSize, color, lineHeight, align } = value;
  if (typeof id !== "string" || typeof name !== "string") return null;
  if (name.trim() === "") return null;
  const size = clampedPx(fontSize, clampFontSize);
  const leading = clampedPx(lineHeight, clampLineHeight);
  return {
    id,
    name: name.trim(),
    ...(typeof font === "string" ? { font } : {}),
    ...(size !== undefined ? { fontSize: size } : {}),
    ...(isBlockColor(color) ? { color } : {}),
    ...(leading !== undefined ? { lineHeight: leading } : {}),
    ...(isTextAlign(align) ? { align } : {}),
  };
};

export const repairStyles = (
  value: Record<string, unknown>
): Record<StyleId, TextStyle> => {
  const styles: Record<StyleId, TextStyle> = {};
  for (const [key, entry] of Object.entries(value)) {
    const style = repairStyle(entry);
    // Keyed by its own id, not the map key: a hand-edited save can't leave
    // a style that reports one id under another.
    if (style && style.id === key) styles[style.id] = style;
  }
  return styles;
};

/**
 * @generated — Repairs one field of a loaded object: returns the value to
 * keep, or undefined to drop it. Never rejects — rejecting one block rejects
 * the whole document.
 */
export type Repair<C> = (value: unknown, context: C) => unknown;

/** @generated — Every field name declared by any member of a union. */
export type KeysOfUnion<T> = T extends unknown ? keyof T : never;

/**
 * @generated — A repair per field, keyed by the type's own field names, so a
 * misspelled or renamed field is a compile error rather than a silent no-op.
 */
export type Repairs<T, C> = Partial<Record<KeysOfUnion<T>, Repair<C>>>;

/**
 * @generated — Runs each repair on the fields `target` actually has. Absent
 * fields stay absent, so a repair never adds a key the save didn't carry.
 */
export const applyRepairs = <T extends object, C>(
  target: T,
  repairs: Repairs<T, C>,
  context: C
): T => {
  const repaired = { ...target } as Record<string, unknown>;
  for (const [field, repair] of Object.entries(repairs) as [
    string,
    Repair<C>,
  ][]) {
    if (field in repaired) repaired[field] = repair(repaired[field], context);
  }
  return repaired as T;
};

/** @generated — Keep the value if it passes `guard`, else drop it. */
export const keepIf =
  (guard: (value: unknown) => boolean): Repair<unknown> =>
  (value) =>
    guard(value) ? value : undefined;

/** @generated — Clamp a usable number; drop anything else. */
export const clampOrDrop =
  (clamp: (n: number) => number): Repair<unknown> =>
  (value) =>
    clampedPx(value, clamp);

export const isString = (value: unknown): value is string =>
  typeof value === "string";
