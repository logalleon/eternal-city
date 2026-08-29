import { createTheme } from "@mui/material/styles";

/**
 * Minimal print-zine theme: black-on-white "paper" with a single oxblood accent.
 * Souvenir (serif) is the reading face; Futura Bold carries the UI chrome/labels.
 */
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
    fontFamily: "SouvenirRegular, Georgia, serif",
    button: {
      fontFamily: "FuturaBold, sans-serif",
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
          fontFamily: "FuturaBold, sans-serif",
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
