import { FC } from "react";
import Box from "@mui/material/Box";
import { BlockColor } from "../../../../types";
import { INK } from "../../../../theme";

/**
 * @generated — The block's current ink over its current marker, so the row
 * says what it's set to without spelling out two hex values. An unset value
 * shows the leaf's own default, which is the honest preview: that is what the
 * block is actually drawn in.
 */
export const ColorChip: FC<{ color?: BlockColor; highlight?: BlockColor }> = ({
  color,
  highlight,
}) => (
  <Box
    sx={{
      width: 22,
      height: 16,
      border: `1px solid ${INK}`,
      backgroundColor: highlight ?? "transparent",
      display: "grid",
      placeItems: "center",
      fontFamily: "serif",
      fontSize: 12,
      lineHeight: 1,
      color: color ?? INK,
    }}
  >
    A
  </Box>
);
