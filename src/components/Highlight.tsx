import { FC, ReactNode } from "react";
import Box from "@mui/material/Box";
import { BlockColor } from "../types";

/**
 * @generated
 * The highlighter behind a text leaf's copy.
 *
 * A span around the text rather than a background on the Typography, because a
 * marker follows the words: a background on the block would paint the whole
 * rectangle, including the ragged right margin and the line-box gaps a short
 * last line leaves. `box-decoration-break: clone` is what makes every wrapped
 * line get its own padded box instead of one run split across three.
 *
 * No highlight renders no element at all, so an un-highlighted block's DOM is
 * exactly what it was before this existed.
 */
export const Highlight: FC<{
  color?: BlockColor;
  children: ReactNode;
}> = ({ color, children }) =>
  color === undefined ? (
    <>{children}</>
  ) : (
    <Box
      component="span"
      sx={{
        backgroundColor: color,
        // Padding in em so the marker scales with the block's own size.
        px: "0.15em",
        py: "0.04em",
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
      }}
    >
      {children}
    </Box>
  );
