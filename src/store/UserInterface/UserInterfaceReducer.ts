export enum Mode {
  EditingMode = "EditingMode",
  ViewingMode = "ViewingMode",
}

export type UserInterfaceState = {
  mode: Mode;
}

export enum UserInterfaceActionTypes {
  SET_MODE = "SET_MODE",
}

export type UserInterfaceActions = {
  type: UserInterfaceActionTypes.SET_MODE;
  payload: Mode;
}

export const initialUserInterface: UserInterfaceState = {
  mode: Mode.ViewingMode,
};

export const UserInterfaceReducer = (state: UserInterfaceState, action: UserInterfaceActions): UserInterfaceState => {
  const { type, payload } = action;
  switch (type) {
    case UserInterfaceActionTypes.SET_MODE:
      return {
        ...state,
        mode: payload,
      };
    default:
      return state;
  }
};
