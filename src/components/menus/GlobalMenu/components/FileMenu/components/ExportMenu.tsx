import { FC, useState } from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { displayName, failureMessage, waitForPrintAssets } from "../fileMenuUtils";

/**
 * "Export to" and its formats. Owns the whole PDF path: under Electron the
 * bridge renders the print twin; in a browser tab the same print stylesheet
 * does the work and the user picks "Save as PDF" from the print dialog.
 */
export const ExportMenu: FC<{ onMessage: (message: string) => void }> = ({
  onMessage,
}) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const exportPdf = async () => {
    setAnchor(null);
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
      >
        <MenuItem onClick={() => void exportPdf()}>PDF…</MenuItem>
      </Menu>
    </>
  );
};
