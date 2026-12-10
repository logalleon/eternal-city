import { useContext } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { FitScreen, Fullscreen } from "@mui/icons-material";
import {
  UserInterfaceActionTypes,
  UserInterfaceContext,
  UserInterfaceDispatchContext,
  Zoom,
} from "../../../../store/UserInterface";

const LABEL: Record<Zoom, string> = {
  [Zoom.Fit]: "Fit",
  [Zoom.Actual]: "100%",
};

export const ZoomMenu = () => {
  const { zoom } = useContext(UserInterfaceContext);
  const dispatch = useContext(UserInterfaceDispatchContext);

  const onChange = (_e: unknown, value: Zoom | null) => {
    if (value) {
      dispatch({ type: UserInterfaceActionTypes.SET_ZOOM, payload: value });
    }
  };

  return (
    <ToggleButtonGroup size="small" exclusive value={zoom} onChange={onChange}>
      <ToggleButton value={Zoom.Fit}>
        {LABEL[Zoom.Fit]} <FitScreen sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
      <ToggleButton value={Zoom.Actual}>
        {LABEL[Zoom.Actual]} <Fullscreen sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};
