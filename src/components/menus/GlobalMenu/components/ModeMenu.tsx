import { useContext } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { EditNote, Visibility } from "@mui/icons-material";
import {
  Mode,
  UserInterfaceActionTypes,
  UserInterfaceContext,
  UserInterfaceDispatchContext,
} from "../../../../store/UserInterface";

export const ModeMenu = () => {
  const { mode } = useContext(UserInterfaceContext);
  const dispatch = useContext(UserInterfaceDispatchContext);

  const onChange = (_e: unknown, value: Mode | null) => {
    if (value) {
      dispatch({ type: UserInterfaceActionTypes.SET_MODE, payload: value });
    }
  };

  return (
    <ToggleButtonGroup size="small" exclusive value={mode} onChange={onChange}>
      <ToggleButton value={Mode.EditingMode}>
        Edit <EditNote sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
      <ToggleButton value={Mode.ViewingMode}>
        View <Visibility sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};
