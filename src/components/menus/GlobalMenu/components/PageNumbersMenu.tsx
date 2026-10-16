import { useContext, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Menu from "@mui/material/Menu";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { FormatListNumbered } from "@mui/icons-material";
import { MAX_FIRST_PAGE_NUMBER, MIN_FIRST_PAGE_NUMBER } from "../../../../types";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";
import { CountInput } from "../../CountInput";

/**
 * @generated — Printed folios and where they start. A popover rather than a
 * toggle because it holds two settings. The start number also renumbers the
 * on-screen labels, so it stays enabled while folios are hidden.
 */
export const PageNumbersMenu = () => {
  const { showPageNumbers, firstPageNumber } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<FormatListNumbered />}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        Numbers
      </Button>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
      >
        <Box sx={{ px: 2, py: 1, display: "grid", gap: 1 }}>
          <FormControlLabel
            label="Print page numbers"
            control={
              <Switch
                size="small"
                checked={showPageNumbers}
                onChange={(_e, checked) =>
                  dispatch({
                    type: DocumentActionTypes.SET_SHOW_PAGE_NUMBERS,
                    payload: checked,
                  })
                }
              />
            }
          />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" sx={{ flexGrow: 1 }}>
              First inside page is
            </Typography>
            <CountInput
              value={firstPageNumber}
              min={MIN_FIRST_PAGE_NUMBER}
              max={MAX_FIRST_PAGE_NUMBER}
              label="First page number"
              onCommit={(value) =>
                dispatch({
                  type: DocumentActionTypes.SET_FIRST_PAGE_NUMBER,
                  payload: value,
                })
              }
            />
          </Box>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            Covers are never numbered.
          </Typography>
        </Box>
      </Menu>
    </>
  );
};
