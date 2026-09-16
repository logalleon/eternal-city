import {
  BlockFont,
  clampFontSize,
  ComponentType,
  Font,
  isBlockColor,
  PAGES_PER_SHEET,
  Page,
  PageComponent,
  PageSize,
  TitleType,
} from "../../types";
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

  switch (componentType) {
    case ComponentType.Title:
      return (
        typeof value.text === "string" &&
        Object.values(TitleType).includes(value.titleType as TitleType)
      );
    case ComponentType.Text:
    case ComponentType.Byline:
      return typeof value.text === "string";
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
const normalize = (pages: Page[]): Page[] =>
  pages.map((page, i) => ({
    ...page,
    number: i + 1,
    components: page.components.map((component, index) => ({
      ...component,
      index,
      editing: false,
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
      ...("highlight" in component && !isBlockColor(component.highlight)
        ? { highlight: undefined }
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
  if (!validPages(document.pages)) return null;

  const pages = normalize(document.pages);
  return {
    pageSize: document.pageSize as PageSize,
    newBlockFont: (document.newBlockFont as BlockFont) ?? Font.Souvenir,
    newBlockFontSize:
      document.newBlockFontSize === undefined
        ? undefined
        : clampFontSize(document.newBlockFontSize),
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
