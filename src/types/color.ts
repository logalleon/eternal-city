/**
 * @generated
 * Per-block ink and highlighter.
 *
 * Stored as a `#rrggbb` string rather than an enum, because the swatches below
 * are a starting point and not the whole set — the native color input hands
 * back arbitrary hex, and a zine that wants a fluorescent nobody anticipated
 * should get it. That openness is why the value is validated on load (see
 * documentStorage) instead of being trusted like an enum member would be.
 *
 * Absent = the leaf's own color, which is what every document written before
 * this field had: ink for body, oxblood for zine and section titles, secondary
 * for a byline. Absent highlight = no highlight at all.
 */
export type BlockColor = string;

const HEX = /^#[0-9a-f]{6}$/i;

export const isBlockColor = (value: unknown): value is BlockColor =>
  typeof value === "string" && HEX.test(value);

/**
 * `<input type="color">` has no empty state — it must show something. When the
 * block carries no override the picker opens on ink, which is the color the
 * body text is already drawn in.
 */
export const PICKER_FALLBACK = "#111111";

export type Swatch = { label: string; value: BlockColor };

/**
 * The quick picks: the two chrome colors, paper (for text on a dark
 * highlight), then a risograph-ish spread — the inks a home zine actually
 * looks like. Shared by both rows of the picker, because a highlight and an
 * ink want the same vocabulary.
 */
export const SWATCHES: Swatch[] = [
  { label: "Ink", value: "#111111" },
  { label: "Oxblood", value: "#8c2f2f" },
  { label: "Paper", value: "#ffffff" },
  { label: "Fluorescent pink", value: "#ff48b0" },
  { label: "Red", value: "#f15060" },
  { label: "Orange", value: "#ff6c2f" },
  { label: "Yellow", value: "#ffe800" },
  { label: "Green", value: "#00a95c" },
  { label: "Blue", value: "#0078bf" },
  { label: "Purple", value: "#765ba7" },
];

/** @generated — The picker's name for a color: the swatch's, or the hex. */
export const colorLabel = (color: BlockColor): string =>
  SWATCHES.find((swatch) => swatch.value.toLowerCase() === color.toLowerCase())
    ?.label ?? color.toUpperCase();
