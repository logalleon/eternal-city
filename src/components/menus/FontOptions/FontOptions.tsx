import { FC } from "react";
import Divider from "@mui/material/Divider";
import MenuItem from "@mui/material/MenuItem";
import { BlockFont, FONTS, fontLabel, fontStack } from "../../../types";
import { useSystemFonts } from "../../useSystemFonts";

/**
 * @generated — The pick list shared by the global FontMenu and BlockFontMenu:
 * the bundled faces, a divider, then the machine's installed families. The
 * system fetch is opt-in via a "System fonts…" item, because the API needs a
 * click for its permission prompt — an effect on mount would be racing the
 * user-activation window instead of riding a gesture.
 *
 * System families self-preview where installed and fall through the CSS stack
 * where not, same as a bundled face with a missing file.
 */
export const FontOptions: FC<{
  current: BlockFont;
  onSelect: (font: BlockFont) => void;
}> = ({ current, onSelect }) => {
  const { families, status, load } = useSystemFonts();

  return (
    <>
      {FONTS.map((font) => (
        <MenuItem
          key={font}
          selected={font === current}
          onClick={() => onSelect(font)}
          sx={{ fontFamily: fontStack(font) }}
        >
          {fontLabel(font)}
        </MenuItem>
      ))}
      <Divider />
      {status === "unsupported" && (
        <MenuItem disabled>System fonts unavailable</MenuItem>
      )}
      {status === "idle" && <MenuItem onClick={load}>System fonts…</MenuItem>}
      {status === "loading" && <MenuItem disabled>Loading system fonts…</MenuItem>}
      {status === "error" && <MenuItem onClick={load}>Retry system fonts</MenuItem>}
      {status === "ready" &&
        families?.map((family) => (
          <MenuItem
            key={family}
            selected={family === current}
            onClick={() => onSelect(family)}
            sx={{ fontFamily: fontStack(family) }}
          >
            {family}
          </MenuItem>
        ))}
    </>
  );
};
