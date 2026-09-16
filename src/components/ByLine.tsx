import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { BlockColor, BlockFont } from "../types";
import { BYLINE_STYLE, leafSx } from "./blockStyle";
import { Highlight } from "./Highlight";

export const ByLine: FC<{
  font?: BlockFont;
  /** @generated — px override; absent = the variant's size. */
  fontSize?: number;
  /** @generated — ink override; absent = the theme's secondary text. */
  color?: BlockColor;
  /** @generated — highlighter behind the words; absent = none. */
  highlight?: BlockColor;
  children: ReactNode;
}> = ({ font, fontSize, color, highlight, children }) => (
  <Typography
    variant={BYLINE_STYLE.variant}
    sx={{
      ...leafSx(BYLINE_STYLE, { font, fontSize, color }),
      mb: BYLINE_STYLE.mb,
    }}
  >
    <Highlight color={highlight}>{children}</Highlight>
  </Typography>
);
