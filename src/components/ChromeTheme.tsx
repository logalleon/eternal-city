import { FC, PropsWithChildren, useContext, useEffect, useMemo } from "react";
import { ThemeProvider } from "@mui/material/styles";
import { UserInterfaceContext } from "../store/UserInterface";
import { INK, PAPER, createChromeTheme } from "../theme";

/**
 * @generated
 * Sits between the store and the app so the MUI theme can follow the editor
 * colors. Everything MUI-drawn reads the theme; the two things outside MUI —
 * the body behind the pages and any plain text in the chrome — read the
 * matching custom properties, published on :root here so index.scss can stay
 * static. The pages themselves keep --ink and --paper untouched.
 */
export const ChromeTheme: FC<PropsWithChildren> = ({ children }) => {
  const { editor } = useContext(UserInterfaceContext);
  const theme = useMemo(() => createChromeTheme(editor), [editor]);

  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--chrome-ink", editor.ink ?? INK);
    root.setProperty("--chrome-paper", editor.paper ?? PAPER);
  }, [editor]);

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
};
