import { useContext } from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import {
  BleedMenu,
  ColumnsMenu,
  EditorMenu,
  FileMenu,
  FontMenu,
  ModeMenu,
  PageCountMenu,
  PageNumbersMenu,
  PageSizeMenu,
  PageViewMenu,
  ProofMenu,
  ZoomMenu,
} from "./components";
import { Mode, UserInterfaceContext } from "../../../store/UserInterface";
import { APP_FONT } from "../../../theme";

// @generated — Shared by both rows. Wrapping needs a row gap of its own and
// a little vertical padding so a second line doesn't butt against the first.
const ROW = { gap: 1.5, rowGap: 1, py: 0.75, flexWrap: "wrap" } as const;

export const GlobalMenu = () => {
  const { mode } = useContext(UserInterfaceContext);
  const editing = mode === Mode.EditingMode;

  return (
    <AppBar position="sticky" className="app-bar">
      {/* Two rows, ribbon-style: the app itself on top, page layout beneath.
          Both live in this one AppBar so the print stylesheet can hide the
          whole bar with a single `.app-bar` rule. Sticky rather than fixed,
          and rows that wrap: a narrow window folds each row onto more lines,
          and the bar has to keep its place in flow so the pages clear it
          whatever height it ends up at. */}
      <Toolbar variant="dense" sx={ROW}>
        <Typography
          sx={{
            fontFamily: APP_FONT,
            fontSize: 16,
            color: "text.primary",
            mr: 1,
          }}
        >
          candlelight
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        {/* File operations, then document-level settings. */}
        <FileMenu />
        <Divider orientation="vertical" variant="middle" flexItem />
        {editing && <PageCountMenu />}
        {editing && <PageNumbersMenu />}
        {editing && <FontMenu />}
        <PageSizeMenu />
        <ColumnsMenu />
        <BleedMenu />
      </Toolbar>
      {/* The layout row: how the pages are viewed on screen. */}
      <Toolbar
        variant="dense"
        sx={{ ...ROW, borderTop: 1, borderColor: "divider" }}
      >
        <ModeMenu />
        <PageViewMenu />
        <ZoomMenu />
        {/* @generated — Proofing aids, beside the views they dress. */}
        <ProofMenu />
        <Box sx={{ flexGrow: 1 }} />
        {/* The editor's own look, apart from the page controls: it changes
            nothing about the zine. */}
        <EditorMenu />
      </Toolbar>
    </AppBar>
  );
};
