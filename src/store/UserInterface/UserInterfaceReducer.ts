import { BlockColor } from "../../types";

export enum Mode {
  EditingMode = "EditingMode",
  ViewingMode = "ViewingMode",
}

export enum PageView {
  /** One page at a time, stacked vertically. */
  Single = "Single",
  /** Facing pages butted at the fold, the way the folded sheet reads. */
  SideBySide = "SideBySide",
  /**
   * @generated — Each printed sheet, front face over back, laid out exactly as
   * the booklet export imposes it. A proof of what leaves the printer.
   */
  Sheet = "Sheet",
}

/**
 * @generated — How the print twin lays the document out on paper. A viewer
 * concern rather than a document one: the artifact is the same zine either way.
 */
export enum PrintLayout {
  /** Imposed two-up on landscape sheets, front then back, ready to fold. */
  Booklet = "Booklet",
  /** One trim-size page per sheet, in slot order, for a print shop to impose. */
  SinglePages = "SinglePages",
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
  // Trim/bleed/safe-area overlay. An authoring aid — it never prints, and it
  // is deliberately available in both editing and viewing mode.
  showBleed: boolean;
  // @generated — Proofing aids, screen-only like the guides and never printed:
  // the copier look, and the overleaf seen through the paper. See _proof.scss.
  showPhotocopy: boolean;
  showThrough: boolean;
  pageView: PageView;
  // Screen-only scaling. The DOM keeps physical units, so print is unaffected.
  zoom: Zoom;
  // @generated — Set by the export menu just before printing.
  printLayout: PrintLayout;
  // @generated — The selected absolute object, set only via the object
  // viewer. Selection is a viewing concern; it never prints.
  selectedComponentId: string | null;
  // @generated — Persisted across sessions (see editorStorage), unlike the
  // rest of this state, because a reader who chose a dark desk wants it back.
  editor: EditorColors;
};

export enum UserInterfaceActionTypes {
  SET_MODE = "SET_MODE",
  SET_BLEED = "SET_BLEED",
  SET_PHOTOCOPY = "SET_PHOTOCOPY",
  SET_SHOW_THROUGH = "SET_SHOW_THROUGH",
  SET_PAGE_VIEW = "SET_PAGE_VIEW",
  SET_ZOOM = "SET_ZOOM",
  SET_PRINT_LAYOUT = "SET_PRINT_LAYOUT",
  SET_SELECTED_COMPONENT = "SET_SELECTED_COMPONENT",
  SET_EDITOR_COLORS = "SET_EDITOR_COLORS",
}

export type UserInterfaceActions =
  | {
      type: UserInterfaceActionTypes.SET_MODE;
      payload: Mode;
    }
  | {
      type: UserInterfaceActionTypes.SET_BLEED;
      payload: boolean;
    }
  | {
      type: UserInterfaceActionTypes.SET_PHOTOCOPY;
      payload: boolean;
    }
  | {
      type: UserInterfaceActionTypes.SET_SHOW_THROUGH;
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
  | {
      type: UserInterfaceActionTypes.SET_PRINT_LAYOUT;
      payload: PrintLayout;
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
  showBleed: false,
  showPhotocopy: false,
  showThrough: false,
  pageView: PageView.Single,
  zoom: Zoom.Fit,
  printLayout: PrintLayout.Booklet,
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
    case UserInterfaceActionTypes.SET_BLEED:
      return {
        ...state,
        showBleed: payload,
      };
    case UserInterfaceActionTypes.SET_PHOTOCOPY:
      return {
        ...state,
        showPhotocopy: payload,
      };
    case UserInterfaceActionTypes.SET_SHOW_THROUGH:
      return {
        ...state,
        showThrough: payload,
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
    case UserInterfaceActionTypes.SET_PRINT_LAYOUT:
      return {
        ...state,
        printLayout: payload,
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
