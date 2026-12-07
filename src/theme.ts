import { createTheme } from "@mui/material/styles";
import { Font, fontStack } from "./types";
import type { EditorColors } from "./store/UserInterface/UserInterfaceReducer";

/**
 * Print-shop chrome: ink on paper, one hairline weight, no radius, and a hover
 * that inverts like a stamped label rather than fading. Special Elite
 * (typewriter) sets every control in tracked small caps; Oswald tracks the
 * tiny group labels; Permanent Marker is the wordmark's hand. The document's
 * reading face is per-block, defaulting to Fraunces (see types/font.ts).
 */

/**
 * The app's own face. Kept next to the theme because every chrome reference
 * (wordmark, buttons) should share one source of truth. Duplicated by hand in
 * style/index.scss — keep them in sync, like the color tokens.
 */
export const APP_FONT = fontStack(Font.SpecialElite);
/** @generated — Tracked caps for group labels and page captions (_chrome.scss). */
export const LABEL_FONT = fontStack(Font.Oswald);
/** @generated — The wordmark only. A marker, because the app is hand-made. */
export const DISPLAY_FONT = fontStack(Font.PermanentMarker);

export const INK = "#000";
export const INK_SECONDARY = "rgba(0, 0, 0, 0.6)";
export const PAPER = "#ffffff";
export const ACCENT = "#8c2f2f"; // oxblood — the artifact's accent, never chrome

/** @generated — Every control label: typewriter caps, tracked like a nav bar. */
const LABEL = {
  fontFamily: APP_FONT,
  fontSize: 12,
  letterSpacing: "0.05em",
  textTransform: "uppercase" as const,
};

/**
 * @generated
 * The chrome theme for a given ink and paper. INK and PAPER above stay the
 * defaults for blocks (see blockStyle) — this only recolors the app itself.
 * Primary follows the ink too, so anything MUI paints primary — selected
 * menu items, focus states — reads as the editor's color, not oxblood; the
 * accent is the one color reserved for the artifact.
 *
 * Hover lifts a control off the paper with a hard offset shadow, the way the
 * wordmark sits; pressing it and selecting it invert, ink for paper. One rule
 * for any pairing — there is no hover tint to pick against each ink — and a
 * lift does not strobe the way inversion would as the cursor crosses a dense
 * row. Menu rows still invert on hover: a list is read top to bottom.
 */
export const createChromeTheme = ({ ink = INK, paper = PAPER }: EditorColors) => {
  const invert = {
    backgroundColor: ink,
    color: paper,
    borderColor: ink,
  };
  const lift = {
    boxShadow: `2px 2px 0 ${ink}`,
    transform: "translate(-1px, -1px)",
  };
  return createTheme({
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
      button: LABEL,
    },
    components: {
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: "none" } },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: "inherit" },
        // The bottom edge is pinked in _chrome.scss, not ruled here.
        styleOverrides: { root: { backgroundColor: paper } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            minHeight: 32,
            padding: "4px 8px",
            color: ink,
            transition: "none",
            "&:hover": lift,
            "&:active": invert,
          },
          outlined: { borderColor: ink },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            ...LABEL,
            padding: "4px 8px",
            color: ink,
            borderColor: ink,
            transition: "none",
            "&:hover": lift,
            "&:active": invert,
            "&.Mui-selected": { ...invert, "&:hover": { ...invert, ...lift } },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            color: ink,
            transition: "none",
            "&:hover": lift,
            "&:active": invert,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 0, fontFamily: APP_FONT },
        },
      },
      // Popovers are boxes on the desk: a hairline, no shadow.
      MuiMenu: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          paper: { border: `1px solid ${ink}` },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontSize: 12,
            // Rows that hold a field or a toggle group keep their paper: an
            // inverted row would swallow the control's own ink.
            "&:not(:has(input, .MuiToggleButtonGroup-root))": {
              "&:hover, &.Mui-selected, &.Mui-selected:hover": invert,
            },
            // Everything inside a row follows the row's ink when it inverts.
            "& .MuiListItemIcon-root": { color: "inherit" },
            "& .MuiListItemText-secondary": { color: "inherit", opacity: 0.7 },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          notchedOutline: { borderColor: ink },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: { ...invert, borderRadius: 0, fontFamily: APP_FONT },
        },
      },
    },
  });
};

/** The default chrome, for anything that needs a theme outside ChromeTheme. */
export const theme = createChromeTheme({});
