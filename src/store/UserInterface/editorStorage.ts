import { isBlockColor } from "../../types";
import { EditorColors } from "./UserInterfaceReducer";

/**
 * @generated
 * The chrome colors live in localStorage on their own, apart from the
 * document: they describe this machine's editor, not the zine, so they must
 * survive opening a different file and must not travel with a saved one.
 * Under Electron, localStorage is per-app and persists like any other
 * preference; in a browser tab it is the same store the document save uses.
 */
const STORAGE_KEY = "candlelight_editor";
const SAVE_VERSION = 1;

type SavedEditor = { version: number; editor: EditorColors };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Only `#rrggbb` is kept, for the same reason block colors are validated: an
 * unparseable value would leave the whole chrome in a color nobody chose.
 * Anything else — absent, corrupt, a future version — falls back to default.
 */
const parse = (raw: string): EditorColors => {
  const saved: unknown = JSON.parse(raw);
  if (!isRecord(saved) || saved.version !== SAVE_VERSION) return {};
  const { editor } = saved as Partial<SavedEditor>;
  if (!isRecord(editor)) return {};
  return {
    ...(isBlockColor(editor.ink) ? { ink: editor.ink } : {}),
    ...(isBlockColor(editor.paper) ? { paper: editor.paper } : {}),
  };
};

export const loadEditorColors = (): EditorColors => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? parse(raw) : {};
  } catch {
    return {};
  }
};

/** Best-effort: a preference that fails to persist is not worth an alert. */
export const saveEditorColors = (editor: EditorColors): void => {
  try {
    const saved: SavedEditor = { version: SAVE_VERSION, editor };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Quota or a private window; the colors still apply for this session.
  }
};
