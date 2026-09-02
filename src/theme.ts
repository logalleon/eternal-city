import { createTheme } from "@mui/material/styles";
import { Font, fontStack } from "./types";

/**
 * Minimal print-zine theme: black-on-white "paper" with a single oxblood accent.
 * Special Elite (typewriter) carries the app chrome; the document's reading
 * face is per-block, defaulting to Souvenir (see types/font.ts).
 */

/**
 * The app's own face. Kept next to the theme because every chrome reference
 * (wordmark, buttons) should share one source of truth. Duplicated by hand in
 * style/index.scss — keep them in sync, like the color tokens.
 */
export const APP_FONT = fontStack(Font.SpecialElite);

export const INK = "#111";
export const PAPER = "#ffffff";
export const ACCENT = "#8c2f2f"; // oxblood

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: ACCENT },
    background: { default: PAPER, paper: PAPER },
    text: { primary: INK },
    divider: INK,
  },
  shape: { borderRadius: 0 },
  typography: {
    fontFamily: APP_FONT,
    button: {
      fontFamily: APP_FONT,
      fontSize: 12,
      textTransform: "none",
      letterSpacing: "0.02em",
    },
  },
  components: {
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: "inherit" },
      styleOverrides: {
        root: {
          backgroundColor: PAPER,
          borderBottom: `1px solid ${INK}`,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 32 },
        outlined: {
          borderColor: INK,
          color: INK,
          "&:hover": { borderColor: ACCENT, color: ACCENT, background: "none" },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          fontFamily: APP_FONT,
          fontSize: 12,
          textTransform: "none",
          color: INK,
          borderColor: INK,
          "&.Mui-selected": {
            color: PAPER,
            backgroundColor: ACCENT,
            "&:hover": { backgroundColor: ACCENT },
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { color: INK, "&:hover": { color: ACCENT } },
      },
    },
  },
});
