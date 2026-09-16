import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { BlockColor, BlockFont } from "../types";
import { TEXT_STYLE, leafSx } from "./blockStyle";
import { Highlight } from "./Highlight";

export const Body: FC<{
  font?: BlockFont;
  /** @generated — px override; absent = the variant's size. */
  fontSize?: number;
  /** @generated — ink override; absent = the theme's body ink. */
  color?: BlockColor;
  /** @generated — highlighter behind the words; absent = none. */
  highlight?: BlockColor;
  children: ReactNode;
}> = ({ font, fontSize, color, highlight, children }) => (
  <Typography
    variant={TEXT_STYLE.variant}
    sx={{
      ...leafSx(TEXT_STYLE, { font, fontSize, color }),
      mb: TEXT_STYLE.mb,
    }}
  >
    <Highlight color={highlight}>{children}</Highlight>
  </Typography>
);
