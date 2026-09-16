import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { BlockColor, BlockFont, TitleType } from "../types";
import { TITLE_STYLE, leafSx } from "./blockStyle";
import { Highlight } from "./Highlight";

/**
 * Variant, weight and ink per title type come from TITLE_STYLE, which
 * Editable's inline field reads too — the field has to wrap identically to the
 * rendered block.
 */
export const Heading: FC<{
  titleType: TitleType;
  font?: BlockFont;
  /** @generated — px override; absent = the variant's size. */
  fontSize?: number;
  /** @generated — ink override; absent = this title type's own color. */
  color?: BlockColor;
  /** @generated — highlighter behind the words; absent = none. */
  highlight?: BlockColor;
  children: ReactNode;
}> = ({ titleType, font, fontSize, color, highlight, children }) => {
  const style = TITLE_STYLE[titleType];
  return (
    <Typography
      variant={style.variant}
      sx={{ ...leafSx(style, { font, fontSize, color }), mb: style.mb }}
    >
      <Highlight color={highlight}>{children}</Highlight>
    </Typography>
  );
};
