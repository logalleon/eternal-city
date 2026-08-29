import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { TitleType } from "../types";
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

export const Heading: FC<{ titleType: TitleType; children: ReactNode }> = ({
  titleType,
  children,
}) => (
  <Typography
    variant={VARIANT[titleType]}
    sx={{
      fontFamily: "SouvenirBold, Georgia, serif",
      color: COLOR[titleType],
      lineHeight: 1.15,
      mb: 0.5,
    }}
  >
    {children}
  </Typography>
);
