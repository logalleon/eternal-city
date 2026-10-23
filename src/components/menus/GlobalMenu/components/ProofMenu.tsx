import { useContext } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { Contrast, FlipToBack } from "@mui/icons-material";
import {
  UserInterfaceActionTypes,
  UserInterfaceContext,
  UserInterfaceDispatchContext,
} from "../../../../store/UserInterface";

/** @generated — The two proofing aids, as the group's values. */
enum Proof {
  Photocopy = "Photocopy",
  ShowThrough = "ShowThrough",
}

/**
 * @generated
 * Proofing aids: the copier look, and the overleaf seen through the paper.
 * Screen-only and independent of each other, so a non-exclusive group. Not
 * gated by mode, like the bleed guides — proofing is what View mode is for.
 */
export const ProofMenu = () => {
  const { showPhotocopy, showThrough } = useContext(UserInterfaceContext);
  const dispatch = useContext(UserInterfaceDispatchContext);

  const value = [
    ...(showPhotocopy ? [Proof.Photocopy] : []),
    ...(showThrough ? [Proof.ShowThrough] : []),
  ];

  const onChange = (_e: unknown, next: Proof[]) => {
    const photocopy = next.includes(Proof.Photocopy);
    const through = next.includes(Proof.ShowThrough);
    if (photocopy !== showPhotocopy) {
      dispatch({
        type: UserInterfaceActionTypes.SET_PHOTOCOPY,
        payload: photocopy,
      });
    }
    if (through !== showThrough) {
      dispatch({
        type: UserInterfaceActionTypes.SET_SHOW_THROUGH,
        payload: through,
      });
    }
  };

  return (
    <ToggleButtonGroup size="small" value={value} onChange={onChange}>
      <ToggleButton value={Proof.Photocopy} aria-label="toggle photocopy preview">
        Photocopy <Contrast sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
      <ToggleButton value={Proof.ShowThrough} aria-label="toggle show-through">
        Show-through <FlipToBack sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};
