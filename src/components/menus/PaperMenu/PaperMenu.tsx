import { FC, useContext, useState } from "react";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import { FormatColorFill } from "@mui/icons-material";
import { Page } from "../../../types";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../../../store/Document";
import { ColorOptions } from "../ColorOptions";

/**
 * @generated — A page's paper color, from the footer beneath it. The icon's
 * fill bar previews the current paper so the setting reads without opening.
 */
export const PaperMenu: FC<{ page: Page }> = ({ page }) => {
  const dispatch = useContext(DocumentDispatchContext);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  return (
    <>
      <IconButton
        size="small"
        aria-label="paper color"
        title="Paper color…"
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <FormatColorFill
          fontSize="small"
          sx={{ color: page.paper ?? "inherit" }}
        />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
      >
        <ColorOptions
          label="Paper"
          clearLabel="White"
          value={page.paper}
          onSelect={(paper) =>
            dispatch({
              type: DocumentActionTypes.SET_PAGE_PAPER,
              payload: { pageId: page.id, paper },
            })
          }
        />
      </Menu>
    </>
  );
};
