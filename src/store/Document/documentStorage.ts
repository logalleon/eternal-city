import {
  BlockFont,
  Columns,
  clampFirstPageNumber,
  clampFontSize,
  ComponentType,
  Font,
  replaceRetiredFont,
  isColumns,
  isTableCells,
  PAGES_PER_SHEET,
  Page,
  PageComponent,
  PageSize,
  StyleId,
  TextStyle,
  TitleType,
} from "../../types";
import { DocumentState, initialDocumentState } from "./DocumentReducer";
import { repairComponent, repairPage } from "./componentRepairs";
import {
  isRecord,
  repairStyles,
  validFavoriteFonts,
  validPosition,
} from "./utils";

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
 * instead of being trusted. Every other field is repaired, never rejected —
 * see componentRepairs.
 */
const normalize = (pages: Page[], styles: Record<StyleId, TextStyle>): Page[] =>
  pages.map((page, i) => ({
    ...repairPage(page),
    number: i + 1,
    components: page.components.map((component, index) => ({
      ...repairComponent(component, styles),
      index,
      editing: false,
    })),
  }));

/**
 * A JSON.parse reviver, so every place a save can name a face — blocks,
 * tables, styles, the new-block default, favorites — is covered in one pass
 * instead of one repair per field.
 */
const FONT_KEYS = new Set(["font", "newBlockFont"]);
const reviveRetiredFonts = (key: string, value: unknown): unknown => {
  if (FONT_KEYS.has(key) && typeof value === "string") {
    return replaceRetiredFont(value);
  }
  if (key === "favoriteFonts" && Array.isArray(value)) {
    return value.map((font: unknown) =>
      typeof font === "string" ? replaceRetiredFont(font) : font,
    );
  }
  return value;
};

/** Validates a save of any origin — disk, localStorage, or a download. */
export const parse = (raw: string): DocumentState | null => {
  const saved: unknown = JSON.parse(raw, reviveRetiredFonts);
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
  // @generated — The three below were added after version 2 shipped, so
  // absent is every older save; a present value of the wrong type is corrupt.
  if (document.columns !== undefined && !isColumns(document.columns)) {
    return null;
  }
  if (
    document.showPageNumbers !== undefined &&
    typeof document.showPageNumbers !== "boolean"
  ) {
    return null;
  }
  if (
    document.firstPageNumber !== undefined &&
    (typeof document.firstPageNumber !== "number" ||
      !Number.isFinite(document.firstPageNumber))
  ) {
    return null;
  }
  if (!validPages(document.pages)) return null;

  const styles =
    document.styles === undefined ? {} : repairStyles(document.styles);
  const pages = normalize(document.pages, styles);
  return {
    pageSize: document.pageSize as PageSize,
    newBlockFont: (document.newBlockFont as BlockFont) ?? Font.Fraunces,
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
    // @generated — Two was the UI default before columns moved here.
    columns: (document.columns as Columns | undefined) ?? Columns.Two,
    showPageNumbers: (document.showPageNumbers as boolean | undefined) ?? false,
    firstPageNumber:
      document.firstPageNumber === undefined
        ? 1
        : clampFirstPageNumber(document.firstPageNumber as number),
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

export const isQuotaError = (error: unknown): boolean =>
  error instanceof DOMException &&
  (error.name === "QuotaExceededError" ||
    error.name === "NS_ERROR_DOM_QUOTA_REACHED");

export const saveDocument = (state: DocumentState): SaveFailure | null => {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeDocument(state));
    return null;
  } catch (error) {
    // Neither failure should take the editor down, but they need different
    // advice: out of room is a real possibility here, because image `src` is a
    // data URL and localStorage holds a couple of megabytes at most.
    return isQuotaError(error) ? "full" : "unavailable";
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
