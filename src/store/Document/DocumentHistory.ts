import {
  DocumentActions,
  DocumentActionTypes,
  DocumentReducer,
  DocumentState,
} from "./DocumentReducer";

/**
 * Undo/redo, kept outside DocumentReducer so it stays pure and unaware of
 * time. The provider wraps it in historyReducer: every recorded action pushes
 * the prior state onto `past` and clears `future`; UNDO/REDO shuffle between
 * the stacks and never reach DocumentReducer, so they cannot become history
 * steps themselves.
 *
 * Snapshots are cheap: DocumentReducer never mutates, so each state in the
 * stacks shares all unchanged structure with its neighbors.
 */

export enum HistoryActionTypes {
  UNDO = "UNDO",
  REDO = "REDO",
}

export type HistoryActions =
  | { type: HistoryActionTypes.UNDO }
  | { type: HistoryActionTypes.REDO };

export type DocumentWithHistory = {
  past: DocumentState[];
  present: DocumentState;
  future: DocumentState[];
};

/** Bound on memory, principle more than need — snapshots share structure. */
const HISTORY_LIMIT = 100;

/**
 * Opening and closing a text editor navigates the cursor, not the content:
 * `changes: { editing }` is the only action worth skipping. `save()` commits
 * text and `editing: false` in one action, so a finished text edit is still
 * exactly one undo step.
 */
const isEditingToggle = (action: DocumentActions): boolean =>
  action.type === DocumentActionTypes.UPDATE_COMPONENT &&
  Object.keys(action.payload.changes).every((key) => key === "editing");

export const historyReducer = (
  state: DocumentWithHistory,
  action: DocumentActions | HistoryActions,
): DocumentWithHistory => {
  switch (action.type) {
    case HistoryActionTypes.UNDO: {
      const previous = state.past[state.past.length - 1];
      if (!previous) return state;
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
      };
    }
    case HistoryActionTypes.REDO: {
      const next = state.future[0];
      if (!next) return state;
      return {
        past: [...state.past, state.present],
        present: next,
        future: state.future.slice(1),
      };
    }
    // Opening a document is a swap, not an edit: undoing across files would
    // fight the FileMenu's savedContents bookkeeping.
    case DocumentActionTypes.LOAD_DOCUMENT:
      return {
        past: [],
        present: DocumentReducer(state.present, action),
        future: [],
      };
    default: {
      const present = DocumentReducer(state.present, action);
      // The reducer is allowed to refuse (removing the last sheet); a
      // no-op must not burn a history step.
      if (present === state.present) return state;
      if (isEditingToggle(action)) return { ...state, present };
      return {
        past: [...state.past, state.present].slice(-HISTORY_LIMIT),
        present,
        future: [],
      };
    }
  }
};
