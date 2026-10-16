import { BlockFont } from "../../../types";
import { DocumentState } from "./types";

// @generated — Append on star so the list keeps the order the author
// built it in; filter on unstar. Never touches newBlockFont or any block.
export const toggleFavoriteFont = (
  state: DocumentState,
  font: BlockFont
): DocumentState => {
  const favorites = state.favoriteFonts ?? [];
  const favoriteFonts = favorites.includes(font)
    ? favorites.filter((favorite) => favorite !== font)
    : [...favorites, font];
  return { ...state, favoriteFonts };
};
