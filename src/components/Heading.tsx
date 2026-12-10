import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { BlockColor, BlockFont, TextAlign, TitleType } from "../types";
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
  /**  — px override; absent = the variant's size. */
  fontSize?: number;
  /**  — ink override; absent = this title type's own color. */
  color?: BlockColor;
  /**  — highlighter behind the words; absent = none. */
  highlight?: BlockColor;
  /**  — absent = left. */
  align?: TextAlign;
  /**  — unitless multiple; absent = the variant's leading. */
  lineHeight?: number;
  children: ReactNode;
}> = ({
  titleType,
  font,
  fontSize,
  color,
  lineHeight,
  highlight,
  align,
  children,
}) => {
  const style = TITLE_STYLE[titleType];
  return (
    <Typography
      variant={style.variant}
      sx={{
        ...leafSx(style, { font, fontSize, color, align, lineHeight }),
        mb: style.mb,
      }}
    >
      <Highlight color={highlight}>{children}</Highlight>
    </Typography>
  );
};
