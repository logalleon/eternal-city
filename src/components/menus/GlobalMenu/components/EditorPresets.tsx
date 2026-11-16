import { FC, useContext } from "react";
import ButtonBase from "@mui/material/ButtonBase";
import {
  EditorColors,
  UserInterfaceActionTypes,
  UserInterfaceDispatchContext,
} from "../../../../store/UserInterface";

/**
 * @generated
 * Three desks, each an ink and a paper together. Named for where they come
 * from rather than for their hues: a riso-yellow comics-shop poster, the
 * bone paper of a small-press catalogue, and the same bone ink on black for
 * working at night. Clearing both is the picker's job below.
 */
const PRESETS: { label: string; colors: Required<EditorColors> }[] = [
  { label: "Riso", colors: { ink: "#000000", paper: "#fff200" } },
  { label: "Bone", colors: { ink: "#030303", paper: "#f3f1ea" } },
  { label: "Night", colors: { ink: "#f3f1ea", paper: "#111111" } },
];

const Swatch: FC<{ colors: Required<EditorColors> }> = ({ colors }) => (
  <span
    className="desk-preset__swatch"
    style={{ background: colors.paper, color: colors.ink }}
    aria-hidden="true"
  >
    Aa
  </span>
);

/** A row of desk presets; each sets ink and paper in one action. */
export const EditorPresets = () => {
  const dispatch = useContext(UserInterfaceDispatchContext);
  return (
    <div className="desk-presets">
      {PRESETS.map(({ label, colors }) => (
        <ButtonBase
          key={label}
          className="desk-preset"
          aria-label={`${label} desk`}
          onClick={() =>
            dispatch({
              type: UserInterfaceActionTypes.SET_EDITOR_COLORS,
              payload: colors,
            })
          }
        >
          <Swatch colors={colors} />
          <span className="desk-preset__label">{label}</span>
        </ButtonBase>
      ))}
    </div>
  );
};
