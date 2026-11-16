import { useContext } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import {
  BleedMenu,
  ColumnsMenu,
  EditorMenu,
  FileMenu,
  FontMenu,
  MenuGroup,
  ModeMenu,
  PageCountMenu,
  PageNumbersMenu,
  PageSizeMenu,
  PageViewMenu,
  ProofMenu,
  Wordmark,
  ZoomMenu,
} from "./components";
import { Mode, UserInterfaceContext } from "../../../store/UserInterface";

// @generated — Rows are ruled tables of cells (see MenuGroup), so they carry
// no gap or gutter of their own; the cells rule and pad themselves. Wrapping
// stays on for narrow windows, where cells fold onto a second line.
const ROW = { p: 0, gap: 0, alignItems: "stretch", flexWrap: "wrap" } as const;

export const GlobalMenu = () => {
  const { mode } = useContext(UserInterfaceContext);
  const editing = mode === Mode.EditingMode;

  return (
    <AppBar position="sticky" className="app-bar">
      {/* Two rows, ribbon-style: the document on top, the view beneath.
          Both live in this one AppBar so the print stylesheet can hide the
          whole bar with a single `.app-bar` rule. Sticky rather than fixed,
          and rows that wrap: a narrow window folds each row onto more lines,
          and the bar has to keep its place in flow so the pages clear it
          whatever height it ends up at. */}
      <Toolbar variant="dense" disableGutters sx={ROW}>
        <Wordmark />
        <MenuGroup label="File">
          <FileMenu />
        </MenuGroup>
        {editing && (
          <MenuGroup label="Pages">
            <PageCountMenu />
            <PageNumbersMenu />
          </MenuGroup>
        )}
        <MenuGroup label="Paper">
          <PageSizeMenu />
          <ColumnsMenu />
        </MenuGroup>
      </Toolbar>
      {/* The layout row: how the pages are viewed on screen. */}
      <Toolbar
        variant="dense"
        disableGutters
        sx={{ ...ROW, borderTop: 1, borderColor: "divider" }}
      >
        <MenuGroup label="Mode">
          <ModeMenu />
        </MenuGroup>
        <MenuGroup label="View">
          <PageViewMenu />
          <ZoomMenu />
        </MenuGroup>
        {/* The guides are a proofing aid too, so they sit with the others. */}
        <MenuGroup label="Proof">
          <BleedMenu />
          <ProofMenu />
        </MenuGroup>
        {editing && (
          <MenuGroup label="Type">
            <FontMenu />
          </MenuGroup>
        )}
        {/* The editor's own look, apart from the page controls: it changes
            nothing about the zine. */}
        <MenuGroup label="Desk" end>
          <EditorMenu />
        </MenuGroup>
      </Toolbar>
    </AppBar>
  );
};
