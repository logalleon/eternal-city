import { BlockColor } from "../../types";

export enum Mode {
  EditingMode = "EditingMode",
  ViewingMode = "ViewingMode",
}

export enum Columns {
  Two = "Two",
  Three = "Three",
}

export enum PageView {
  /** One page at a time, stacked vertically. */
  Single = "Single",
  /** Facing pages butted at the fold, the way the folded sheet reads. */
  SideBySide = "SideBySide",
}

export enum Zoom {
  /** Scale a spread down until it fits the viewport width. */
  Fit = "Fit",
  /** True size at 96dpi, scrolling if it overflows. */
  Actual = "Actual",
}

/**
 * @generated — The chrome's own ink and paper: the app bar, buttons, menus,
 * and the desk the pages sit on. Never the pages themselves — those are the
 * artifact and stay ink-on-paper whatever the author picks here. Absent means
 * the theme default (see theme.ts).
 */
export type EditorColors = {
  ink?: BlockColor;
  paper?: BlockColor;
};

export type UserInterfaceState = {
  mode: Mode;
  columns: Columns;
  // Trim/bleed/safe-area overlay. An authoring aid — it never prints, and it
  // is deliberately available in both editing and viewing mode.
  showBleed: boolean;
  pageView: PageView;
  // Screen-only scaling. The DOM keeps physical units, so print is unaffected.
  zoom: Zoom;
  // @generated — The selected absolute object, set only via the object
  // viewer. Selection is a viewing concern; it never prints.
  selectedComponentId: string | null;
  // @generated — Persisted across sessions (see editorStorage), unlike the
  // rest of this state, because a reader who chose a dark desk wants it back.
  editor: EditorColors;
};

export enum UserInterfaceActionTypes {
  SET_MODE = "SET_MODE",
  SET_COLUMNS = "SET_COLUMNS",
  SET_BLEED = "SET_BLEED",
  SET_PAGE_VIEW = "SET_PAGE_VIEW",
  SET_ZOOM = "SET_ZOOM",
  SET_SELECTED_COMPONENT = "SET_SELECTED_COMPONENT",
  SET_EDITOR_COLORS = "SET_EDITOR_COLORS",
}

export type UserInterfaceActions =
  | {
      type: UserInterfaceActionTypes.SET_MODE;
      payload: Mode;
    }
  | {
      type: UserInterfaceActionTypes.SET_COLUMNS;
      payload: Columns;
    }
  | {
      type: UserInterfaceActionTypes.SET_BLEED;
      payload: boolean;
    }
  | {
      type: UserInterfaceActionTypes.SET_PAGE_VIEW;
      payload: PageView;
    }
  | {
      type: UserInterfaceActionTypes.SET_ZOOM;
      payload: Zoom;
    }
  // @generated — Null clears the selection.
  | {
      type: UserInterfaceActionTypes.SET_SELECTED_COMPONENT;
      payload: string | null;
    }
  // @generated — Merged, so one row of the picker can change without
  // restating the other. An explicit undefined clears back to the default.
  | {
      type: UserInterfaceActionTypes.SET_EDITOR_COLORS;
      payload: Partial<EditorColors>;
    };

export const initialUserInterface: UserInterfaceState = {
  mode: Mode.EditingMode,
  columns: Columns.Two,
  showBleed: false,
  pageView: PageView.Single,
  zoom: Zoom.Fit,
  selectedComponentId: null,
  editor: {},
};

export const UserInterfaceReducer = (
  state: UserInterfaceState,
  action: UserInterfaceActions
): UserInterfaceState => {
  const { type, payload } = action;
  switch (type) {
    case UserInterfaceActionTypes.SET_MODE:
      return {
        ...state,
        mode: payload,
      };
    case UserInterfaceActionTypes.SET_COLUMNS:
      return {
        ...state,
        columns: payload,
      };
    case UserInterfaceActionTypes.SET_BLEED:
      return {
        ...state,
        showBleed: payload,
      };
    case UserInterfaceActionTypes.SET_PAGE_VIEW:
      return {
        ...state,
        pageView: payload,
      };
    case UserInterfaceActionTypes.SET_ZOOM:
      return {
        ...state,
        zoom: payload,
      };
    case UserInterfaceActionTypes.SET_SELECTED_COMPONENT:
      return {
        ...state,
        selectedComponentId: payload,
      };
    case UserInterfaceActionTypes.SET_EDITOR_COLORS:
      return {
        ...state,
        editor: { ...state.editor, ...payload },
      };
    default:
      return state;
  }
};
