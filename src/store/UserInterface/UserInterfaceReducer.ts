export enum Mode {
  EditingMode = "EditingMode",
  ViewingMode = "ViewingMode",
}

export enum Columns {
  Two = "Two",
  Three = "Three",
}

export type UserInterfaceState = {
  mode: Mode;
  columns: Columns;
};

export enum UserInterfaceActionTypes {
  SET_MODE = "SET_MODE",
  SET_COLUMNS = "SET_COLUMNS",
}

export type UserInterfaceActions =
  | {
      type: UserInterfaceActionTypes.SET_MODE;
      payload: Mode;
    }
  | {
      type: UserInterfaceActionTypes.SET_COLUMNS;
      payload: Columns;
    };

export const initialUserInterface: UserInterfaceState = {
  mode: Mode.ViewingMode,
  columns: Columns.Two,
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
    default:
      return state;
  }
};
