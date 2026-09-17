import { FC, useContext } from "react";
import Divider from "@mui/material/Divider";
import MenuItem from "@mui/material/MenuItem";
import { BlockFont, FONTS } from "../../../types";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../store/Document";
import { useSystemFonts } from "../../useSystemFonts";
import { FontRow } from "./components";

/**
 * @generated — The pick list shared by the global FontMenu and BlockFontMenu:
 * the project's starred faces, a divider, the bundled faces, a divider, then
 * the machine's installed families. Favorites live on the document so they
 * travel with the save; they are read and toggled here rather than threaded
 * through props so both menus get them for free. A starred face is repeated
 * in its home section rather than moved out of it, so the list below the
 * favorites never shifts. The system fetch is opt-in via a "System fonts…"
 * item, because the API needs a click for its permission prompt — an effect
 * on mount would be racing the user-activation window instead of riding a
 * gesture.
 *
 * System families self-preview where installed and fall through the CSS stack
 * where not, same as a bundled face with a missing file.
 */
export const FontOptions: FC<{
  current: BlockFont;
  onSelect: (font: BlockFont) => void;
}> = ({ current, onSelect }) => {
  const { favoriteFonts = [] } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const { families, status, load } = useSystemFonts();

  const toggleFavorite = (font: BlockFont) =>
    dispatch({ type: DocumentActionTypes.TOGGLE_FAVORITE_FONT, payload: font });

  const row = (font: BlockFont, key: string) => (
    <FontRow
      key={key}
      font={font}
      selected={font === current}
      favorite={favoriteFonts.includes(font)}
      onSelect={onSelect}
      onToggleFavorite={toggleFavorite}
    />
  );

  return (
    <>
      {favoriteFonts.length > 0 && (
        <>
          {favoriteFonts.map((font) => row(font, `favorite:${font}`))}
          <Divider />
        </>
      )}
      {FONTS.map((font) => row(font, font))}
      <Divider />
      {status === "unsupported" && (
        <MenuItem disabled>System fonts unavailable</MenuItem>
      )}
      {status === "idle" && <MenuItem onClick={load}>System fonts…</MenuItem>}
      {status === "loading" && <MenuItem disabled>Loading system fonts…</MenuItem>}
      {status === "error" && <MenuItem onClick={load}>Retry system fonts</MenuItem>}
      {status === "ready" && families?.map((family) => row(family, family))}
    </>
  );
};
