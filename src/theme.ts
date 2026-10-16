import { createTheme } from "@mui/material/styles";
import { Font, fontStack } from "./types";
import type { EditorColors } from "./store/UserInterface/UserInterfaceReducer";

/**
 * Minimal print-zine theme: black-on-white "paper" with a single oxblood
 * accent that belongs to the artifact alone. Special Elite (typewriter)
 * carries the app chrome; the document's reading face is per-block,
 * defaulting to Souvenir (see types/font.ts).
 */

/**
 * The app's own face. Kept next to the theme because every chrome reference
 * (wordmark, buttons) should share one source of truth. Duplicated by hand in
 * style/index.scss — keep them in sync, like the color tokens.
 */
export const APP_FONT = fontStack(Font.SpecialElite);

export const INK = "#000";
export const INK_SECONDARY = "rgba(0, 0, 0, 0.6)";
export const PAPER = "#ffffff";
export const ACCENT = "#8c2f2f"; // oxblood — the artifact's accent, never chrome

/**
 * @generated
 * Chrome buttons rest slightly faded and come up to full ink on hover. One
 * rule for every button so the editor reads the same in any ink and paper —
 * a hover color would have to be chosen against each pairing.
 */
const BUTTON_REST_OPACITY = 0.7;
const hoverable = {
  opacity: BUTTON_REST_OPACITY,
  transition: "opacity 0.1s ease",
  "&:hover": { opacity: 1 },
};

/**
 * @generated
 * The chrome theme for a given ink and paper. INK and PAPER above stay the
 * defaults for blocks (see blockStyle) — this only recolors the app itself.
 * Primary follows the ink too, so anything MUI paints primary — selected
 * menu items, focus states — reads as the editor's color, not oxblood; the
 * accent is the one color reserved for the artifact.
 */
export const createChromeTheme = ({ ink = INK, paper = PAPER }: EditorColors) =>
  createTheme({
    palette: {
      mode: "light",
      // @generated — follows the editor's ink; see the comment above.
      primary: { main: ink },
      background: { default: paper, paper },
      text: { primary: ink },
      divider: ink,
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
            backgroundColor: paper,
            borderBottom: `1px solid ${ink}`,
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { minHeight: 32, ...hoverable },
          outlined: {
            borderColor: ink,
            color: ink,
            "&:hover": { borderColor: ink, background: "none" },
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            fontFamily: APP_FONT,
            fontSize: 12,
            textTransform: "none",
            color: ink,
            borderColor: ink,
            ...hoverable,
            "&.Mui-selected": {
              color: paper,
              backgroundColor: ink,
              "&:hover": { backgroundColor: ink },
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: { color: ink, ...hoverable },
        },
      },
    },
  });

/** The default chrome, for anything that needs a theme outside ChromeTheme. */
export const theme = createChromeTheme({});
