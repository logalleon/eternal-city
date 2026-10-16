import {
  BlockFont,
  clampDividerPadding,
  clampDividerThickness,
  clampFontSize,
  clampLineHeight,
  clampTableCellPadding,
  clampTableColumns,
  clampTableRows,
  ComponentType,
  Font,
  isBlockColor,
  isDividerStyle,
  isTableCells,
  isTextAlign,
  PAGES_PER_SHEET,
  Page,
  PageComponent,
  PageSize,
  repairColumnWidths,
  StyleId,
  tableColumns,
  tableRows,
  TextStyle,
  TitleType,
} from "../../types";
import { resizeCells } from "../../utils";
import { DocumentState, initialDocumentState } from "./DocumentReducer";

export const STORAGE_KEY = "candlelight_project";

/**
 * Bumped whenever the saved shape changes incompatibly. A save from an unknown
 * version is ignored rather than migrated — losing a save is bad, but rendering
 * a half-understood document is worse.
 */
const SAVE_VERSION = 2;

type SavedProject = {
  version: number;
  document: DocumentState;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const validPosition = (value: unknown): boolean =>
  isRecord(value) &&
  Number.isFinite(value.x as number) &&
  Number.isFinite(value.y as number);

/**
 * Per-type, because the block union has no field every member shares beyond
 * BaseComponent. An earlier version checked `text` for everything, which
 * rejected every image — and rejecting one block throws away the whole save.
 */
const validComponent = (value: unknown): value is PageComponent => {
  if (!isRecord(value)) return false;
  const { id, componentType, position } = value;
  if (typeof id !== "string") return false;
  if (position !== undefined && !validPosition(position)) return false;

  // @generated — A styleId of the wrong type is corrupt; one that names no
  // surviving style is merely stale, and normalize() strips it.
  const validStyleId =
    value.styleId === undefined || typeof value.styleId === "string";

  switch (componentType) {
    case ComponentType.Title:
      return (
        validStyleId &&
        typeof value.text === "string" &&
        Object.values(TitleType).includes(value.titleType as TitleType)
      );
    case ComponentType.Text:
    case ComponentType.Byline:
      return validStyleId && typeof value.text === "string";
    // `position` is required on an Image, not optional. Enforcing it here is
    // what stops a pre-images-pass save loading an image with no position:
    // `isAbsolute` would read false and it would flow into Block/Editable,
    // which are typed FlowComponent and cannot render one.
    case ComponentType.Image:
      return (
        typeof value.src === "string" &&
        typeof value.alt === "string" &&
        validPosition(position) &&
        isRecord(value.natural) &&
        Number.isFinite(value.natural.w as number) &&
        Number.isFinite(value.natural.h as number) &&
        (value.scale === undefined || Number.isFinite(value.scale as number))
      );
    // @generated — Every field is optional and normalize() repairs each one,
    // so the discriminant alone is the whole shape.
    case ComponentType.Divider:
      return true;
    // @generated — Rectangular non-empty cells are the whole shape; every
    // other field is optional and repaired by normalize().
    case ComponentType.Table:
      return isTableCells(value.cells);
    default:
      return false;
  }
};

// @generated — Any family string is a legal favorite, for the same reason any
// string is a legal newBlockFont: system faces are an open set.
const validFavoriteFonts = (value: unknown): value is BlockFont[] =>
  Array.isArray(value) && value.every((font) => typeof font === "string");

/**
 * @generated — Styles are repaired entry by entry, like normalize() repairs a
 * block, rather than rejecting the document: a style with a bad color loses
 * the color, a style with no usable id or name is dropped. Only a `styles`
 * that isn't a record at all is corrupt.
 */
const repairStyle = (value: unknown): TextStyle | null => {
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

const repairStyles = (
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

const validPage = (value: unknown): value is Page =>
  isRecord(value) &&
  typeof value.id === "string" &&
  Array.isArray(value.components) &&
  value.components.every(validComponent);

const validPages = (value: unknown): value is Page[] =>
  Array.isArray(value) &&
  value.length >= PAGES_PER_SHEET &&
  value.length % PAGES_PER_SHEET === 0 &&
  value.every(validPage);

/**
 * `index` and `number` are derived from array order, and `editing` is transient
 * UI that should never come back from a save, so all three are recomputed here
 * instead of being trusted.
 *
 * A `font` that isn't a string is dropped here rather than rejected in
 * `validComponent`, and that placement is the point: rejecting one block
 * rejects the whole document. Since system fonts arrived the value is an open
 * set — any family string is kept as-is, and a save naming a font this machine
 * doesn't have still loads; it just falls through the CSS stack. A `fontSize`
 * that isn't a usable number is dropped the same way, and a usable one is
 * clamped — a hand-edited save saying 200 shouldn't throw its block away.
 *
 * @generated — `color` and `highlight` are dropped unless they are `#rrggbb`.
 * Stricter than `font`, and deliberately so: an unknown family degrades to the
 * next face in the stack, but an unparseable color makes the whole `sx` rule
 * invalid and the block renders in a color nobody chose.
 */
const clampedPx = (
  value: unknown,
  clamp: (n: number) => number
): number | undefined =>
  typeof value === "number" && Number.isFinite(value)
    ? clamp(value)
    : undefined;

const normalize = (pages: Page[], styles: Record<StyleId, TextStyle>): Page[] =>
  pages.map((page, i) => ({
    ...page,
    number: i + 1,
    components: page.components.map((component, index) => ({
      ...component,
      index,
      editing: false,
      // @generated — A link to a style that didn't survive is dropped, so a
      // dangling id is never saved. The block keeps the values the style
      // stamped on it, so it still renders as it did.
      ...("styleId" in component &&
      component.styleId !== undefined &&
      !(component.styleId in styles)
        ? { styleId: undefined }
        : {}),
      ...("font" in component && typeof component.font !== "string"
        ? { font: undefined }
        : {}),
      ...("fontSize" in component
        ? {
            fontSize:
              typeof component.fontSize === "number" &&
              Number.isFinite(component.fontSize)
                ? clampFontSize(component.fontSize)
                : undefined,
          }
        : {}),
      ...("color" in component && !isBlockColor(component.color)
        ? { color: undefined }
        : {}),
      // @generated — Same rule as fontSize: unusable is dropped, usable is
      // clamped.
      ...("lineHeight" in component
        ? { lineHeight: clampedPx(component.lineHeight, clampLineHeight) }
        : {}),
      ...("highlight" in component && !isBlockColor(component.highlight)
        ? { highlight: undefined }
        : {}),
      // @generated — Same rule as color: an unknown value is dropped, not
      // rejected, and drops to left.
      ...("align" in component && !isTextAlign(component.align)
        ? { align: undefined }
        : {}),
      // @generated — Divider numbers follow fontSize's rule: unusable is
      // dropped, usable is clamped. Style follows align's: unknown drops to
      // the default.
      ...("padding" in component
        ? { padding: clampedPx(component.padding, clampDividerPadding) }
        : {}),
      ...("thickness" in component
        ? { thickness: clampedPx(component.thickness, clampDividerThickness) }
        : {}),
      ...("style" in component && !isDividerStyle(component.style)
        ? { style: undefined }
        : {}),
      // @generated — Table: a hand-edited save past the bounds is truncated,
      // not rejected. Never pads — validComponent already refused an empty
      // grid. The colors and padding follow the divider's rules.
      ...("cells" in component
        ? {
            cells: resizeCells(
              component.cells,
              clampTableRows(tableRows(component.cells)),
              clampTableColumns(tableColumns(component.cells))
            ),
          }
        : {}),
      // @generated — Checked against the clamped column count above, so a
      // truncated grid drops widths that no longer fit it.
      ...("columnWidths" in component
        ? {
            columnWidths: repairColumnWidths(
              component.columnWidths,
              clampTableColumns(tableColumns(component.cells))
            ),
          }
        : {}),
      ...("cellPadding" in component
        ? {
            cellPadding: clampedPx(
              component.cellPadding,
              clampTableCellPadding
            ),
          }
        : {}),
      ...("borderColor" in component && !isBlockColor(component.borderColor)
        ? { borderColor: undefined }
        : {}),
    })),
  }));

/** Validates a save of any origin — disk, localStorage, or a download. */
export const parse = (raw: string): DocumentState | null => {
  const saved: unknown = JSON.parse(raw);
  if (!isRecord(saved) || saved.version !== SAVE_VERSION) return null;
  const { document } = saved as Partial<SavedProject>;
  if (!isRecord(document)) return null;
  if (!Object.values(PageSize).includes(document.pageSize as PageSize)) {
    return null;
  }
  // The undefined arm matters: saves written before fonts existed carry no
  // newBlockFont, and any string is a legal face now that system fonts are in
  // — only a non-string is a corrupt save.
  if (
    document.newBlockFont !== undefined &&
    typeof document.newBlockFont !== "string"
  ) {
    return null;
  }
  // @generated — Same shape of check as newBlockFont: absent is fine (every
  // pre-size save), anything but a finite number is corrupt.
  if (
    document.newBlockFontSize !== undefined &&
    (typeof document.newBlockFontSize !== "number" ||
      !Number.isFinite(document.newBlockFontSize))
  ) {
    return null;
  }
  // @generated — Absent on every pre-favorites save; a non-array is corrupt.
  if (
    document.favoriteFonts !== undefined &&
    !validFavoriteFonts(document.favoriteFonts)
  ) {
    return null;
  }
  // @generated — Absent on every pre-styles save; a non-record is corrupt.
  if (document.styles !== undefined && !isRecord(document.styles)) {
    return null;
  }
  if (!validPages(document.pages)) return null;

  const styles =
    document.styles === undefined ? {} : repairStyles(document.styles);
  const pages = normalize(document.pages, styles);
  return {
    pageSize: document.pageSize as PageSize,
    newBlockFont: (document.newBlockFont as BlockFont) ?? Font.Souvenir,
    newBlockFontSize:
      document.newBlockFontSize === undefined
        ? undefined
        : clampFontSize(document.newBlockFontSize),
    // @generated — Deduped rather than rejected: a hand-edited save listing a
    // face twice shouldn't lose the document over it.
    favoriteFonts:
      document.favoriteFonts === undefined
        ? undefined
        : Array.from(new Set(document.favoriteFonts)),
    styles,
    pages,
    numberOfPages: pages.length,
  };
};

/** Why a save didn't land, so the button can say something true. */
export type SaveFailure = "full" | "unavailable";

/**
 * The bytes of a save, whatever the destination — a real file under Electron,
 * localStorage in a plain browser tab. Central so every destination writes the
 * same shape, and so dirty tracking can compare a state against the exact
 * string that was last known to be saved.
 */
export const serializeDocument = (state: DocumentState): string =>
  JSON.stringify({ version: SAVE_VERSION, document: state });

export const saveDocument = (state: DocumentState): SaveFailure | null => {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeDocument(state));
    return null;
  } catch (error) {
    // Neither failure should take the editor down, but they need different
    // advice: out of room is a real possibility here, because image `src` is a
    // data URL and localStorage holds a couple of megabytes at most.
    const full =
      error instanceof DOMException &&
      (error.name === "QuotaExceededError" ||
        error.name === "NS_ERROR_DOM_QUOTA_REACHED");
    return full ? "full" : "unavailable";
  }
};

export const loadDocument = (): DocumentState | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? parse(raw) : null;
  } catch {
    return null;
  }
};

/** Lazy initializer for the reducer: the save if there is a usable one. */
export const initializeDocumentState = (): DocumentState =>
  loadDocument() ?? initialDocumentState;
