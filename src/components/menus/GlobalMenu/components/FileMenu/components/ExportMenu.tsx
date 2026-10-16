import { FC, useContext, useState } from "react";
import { flushSync } from "react-dom";
import Button from "@mui/material/Button";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { PAGE_SPECS, PageSpec } from "../../../../../../types";
import { DocumentContext } from "../../../../../../store/Document";
import {
  PrintLayout,
  UserInterfaceActionTypes,
  UserInterfaceDispatchContext,
} from "../../../../../../store/UserInterface";
import { displayName, failureMessage, waitForPrintAssets } from "../fileMenuUtils";

const LAYOUT_LABEL: Record<PrintLayout, string> = {
  [PrintLayout.Booklet]: "PDF booklet, ready to fold…",
  [PrintLayout.SinglePages]: "PDF, one page per sheet…",
};

// @generated — How to print each layout, shown before the dialog opens: a
// wrong duplex setting is the usual way a home-printed booklet fails.
const LAYOUT_HINT: Record<PrintLayout, (spec: PageSpec) => string> = {
  [PrintLayout.Booklet]: ({ sheet }) =>
    `Print on ${sheet} paper at actual size, double-sided, flipping on the short edge. Fold the stack in half and staple along the fold.`,
  [PrintLayout.SinglePages]: ({ label }) =>
    `One ${label} page per sheet, in page order — for a print shop to impose.`,
};

/**
 * "Export to" and its formats. Owns the whole PDF path: under Electron the
 * bridge renders the print twin; in a browser tab the same print stylesheet
 * does the work and the user picks "Save as PDF" from the print dialog.
 */
export const ExportMenu: FC<{ onMessage: (message: string) => void }> = ({
  onMessage,
}) => {
  const dispatch = useContext(UserInterfaceDispatchContext);
  const { pageSize } = useContext(DocumentContext);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const exportPdf = async (layout: PrintLayout) => {
    setAnchor(null);
    // @generated — Synchronous so the print twin has re-rendered in the
    // chosen layout before anything reads it.
    flushSync(() =>
      dispatch({
        type: UserInterfaceActionTypes.SET_PRINT_LAYOUT,
        payload: layout,
      }),
    );
    await waitForPrintAssets();
    const bridge = window.candlelight;
    if (!bridge) {
      window.print();
      return;
    }
    const result = await bridge.exportPdf();
    if (result === null) return;
    if ("error" in result) onMessage(failureMessage(result.error));
    else onMessage(`Exported to ${displayName(result.path)}`);
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        aria-label="export to"
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        Export to
      </Button>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { maxWidth: 360 } } }}
      >
        {Object.values(PrintLayout).map((layout) => (
          <MenuItem
            key={layout}
            onClick={() => void exportPdf(layout)}
            sx={{ whiteSpace: "normal" }}
          >
            <ListItemText
              primary={LAYOUT_LABEL[layout]}
              secondary={LAYOUT_HINT[layout](PAGE_SPECS[pageSize])}
            />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
