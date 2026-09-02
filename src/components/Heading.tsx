import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { Font, TitleType, fontStack } from "../types";
import { ACCENT, INK } from "../theme";

const VARIANT: Record<TitleType, "h3" | "h4" | "h5" | "h6"> = {
  [TitleType.ZineTitle]: "h3",
  [TitleType.ZineSubtitle]: "h4",
  [TitleType.SectionTitle]: "h5",
  [TitleType.Subtitle]: "h6",
};

// Zine + section titles carry the oxblood accent; sub-headings stay ink.
const COLOR: Record<TitleType, string> = {
  [TitleType.ZineTitle]: ACCENT,
  [TitleType.ZineSubtitle]: INK,
  [TitleType.SectionTitle]: ACCENT,
  [TitleType.Subtitle]: INK,
};

/**
 * Weight is pinned to 700 rather than left to the h3-h6 variants, which supply
 * 400 (h3-h5) or 500 (h6). Cuts are chosen by descriptor now, so the weight is
 * what actually selects the bold file — or gets it synthesized on a typeface
 * that has only one.
 */
export const Heading: FC<{
  titleType: TitleType;
  font?: Font;
  children: ReactNode;
}> = ({ titleType, font, children }) => (
  <Typography
    variant={VARIANT[titleType]}
    sx={{
      fontFamily: fontStack(font),
      fontWeight: 700,
      color: COLOR[titleType],
      lineHeight: 1.15,
      mb: 0.5,
    }}
  >
    {children}
  </Typography>
);
