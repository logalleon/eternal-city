import { FC, useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import { Add } from "@mui/icons-material";
import {
  AddTitle,
  AddText,
  AddImage,
  AddDivider,
  AddTable,
} from "./components";

/**
 * An inline insertion point. Rendered above the first block and after every
 * block, it stays out of the way until hovered (or opened), then reveals a "+"
 * that inserts a new block at this position. `afterComponentId` omitted means
 * "insert at the top of the page".
 */
export const AddMenu: FC<{ pageId: string; afterComponentId?: string }> = ({
  pageId,
  afterComponentId,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const close = () => setAnchorEl(null);

  return (
    <Box className={`insert-zone${open ? " is-open" : ""}`}>
      {/* The zone contributes no flow height; the hit area and affordance are
          absolutely positioned over the gap between blocks. */}
      <span className="insert-zone__hit">
        <span className="insert-zone__rule" />
        <IconButton
          className="insert-zone__btn"
          size="small"
          aria-label="insert block"
          onClick={(e) => setAnchorEl(e.currentTarget)}
        >
          <Add fontSize="small" />
        </IconButton>
      </span>
      <Menu anchorEl={anchorEl} open={open} onClose={close}>
        <AddTitle
          pageId={pageId}
          afterComponentId={afterComponentId}
          onAdded={close}
        />
        <AddText
          pageId={pageId}
          afterComponentId={afterComponentId}
          onAdded={close}
        />
        <AddDivider
          pageId={pageId}
          afterComponentId={afterComponentId}
          onAdded={close}
        />
        <AddTable
          pageId={pageId}
          afterComponentId={afterComponentId}
          onAdded={close}
        />
        <AddImage pageId={pageId} onAdded={close} />
      </Menu>
    </Box>
  );
};
