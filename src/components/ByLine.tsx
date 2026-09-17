import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { BlockColor, BlockFont, TextAlign } from "../types";
import { BYLINE_STYLE, leafSx } from "./blockStyle";
import { Highlight } from "./Highlight";

export const ByLine: FC<{
  font?: BlockFont;
  /** @generated — px override; absent = the variant's size. */
  fontSize?: number;
  /** @generated — ink override; absent = the page's secondary ink. */
  color?: BlockColor;
  /** @generated — highlighter behind the words; absent = none. */
  highlight?: BlockColor;
  /** @generated — absent = left. */
  align?: TextAlign;
  /** @generated — unitless multiple; absent = the variant's leading. */
  lineHeight?: number;
  children: ReactNode;
}> = ({ font, fontSize, color, lineHeight, highlight, align, children }) => (
  <Typography
    variant={BYLINE_STYLE.variant}
    sx={{
      ...leafSx(BYLINE_STYLE, { font, fontSize, color, align, lineHeight }),
      mb: BYLINE_STYLE.mb,
    }}
  >
    <Highlight color={highlight}>{children}</Highlight>
  </Typography>
);
