import { useContext, useState } from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { Crop } from "@mui/icons-material";
import { PAGE_SIZES, PAGE_SPECS, PageSize } from "../../../../types";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";

/**
 * Too many options for the toolbar's ToggleButtonGroup, so this uses the
 * anchorEl popover idiom from AddMenu instead.
 */
export const PageSizeMenu = () => {
  const { pageSize } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const close = () => setAnchorEl(null);

  const select = (size: PageSize) => () => {
    dispatch({ type: DocumentActionTypes.SET_PAGE_SIZE, payload: size });
    close();
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Crop fontSize="small" />}
        aria-label="page size"
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        {PAGE_SPECS[pageSize].label}
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={close}>
        {PAGE_SIZES.map((size) => (
          <MenuItem
            key={size}
            selected={size === pageSize}
            onClick={select(size)}
          >
            {PAGE_SPECS[size].label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
