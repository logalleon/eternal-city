import { useContext } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import { CropFree } from "@mui/icons-material";
import {
  UserInterfaceActionTypes,
  UserInterfaceContext,
  UserInterfaceDispatchContext,
} from "../../../../store/UserInterface";

/**
 * Toggles the trim/bleed/safe-area guides. Not gated by mode — spotting
 * content that runs past the safe line matters most while proofing in View.
 */
export const BleedMenu = () => {
  const { showBleed } = useContext(UserInterfaceContext);
  const dispatch = useContext(UserInterfaceDispatchContext);

  const onChange = () =>
    dispatch({
      type: UserInterfaceActionTypes.SET_BLEED,
      payload: !showBleed,
    });

  return (
    <ToggleButton
      size="small"
      value="bleed"
      selected={showBleed}
      onChange={onChange}
      aria-label="toggle bleed guides"
    >
      Bleed <CropFree sx={{ ml: 0.5 }} fontSize="small" />
    </ToggleButton>
  );
};
