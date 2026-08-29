import { useContext } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import {
  BleedMenu,
  ColumnsMenu,
  ModeMenu,
  PageCountMenu,
  PageSizeMenu,
  PageViewMenu,
  ZoomMenu,
} from "./components";
import {
  Mode,
  PageView,
  UserInterfaceContext,
} from "../../../store/UserInterface";
import { ACCENT } from "../../../theme";

export const GlobalMenu = () => {
  const { mode, pageView } = useContext(UserInterfaceContext);
  const editing = mode === Mode.EditingMode;
  // Zoom only has anything to do in spread view; a single page always fits.
  const sideBySide = pageView === PageView.SideBySide;

  return (
    <AppBar position="fixed">
      <Toolbar variant="dense" sx={{ gap: 1.5 }}>
        <Typography
          sx={{
            fontFamily: "FuturaBold, sans-serif",
            fontSize: 16,
            color: ACCENT,
            mr: 1,
          }}
        >
          candlelight
        </Typography>
        <ModeMenu />
        <Box sx={{ flexGrow: 1 }} />
        {editing && <PageCountMenu />}
        <PageSizeMenu />
        <ColumnsMenu />
        <PageViewMenu />
        {sideBySide && <ZoomMenu />}
        <BleedMenu />
      </Toolbar>
    </AppBar>
  );
};
