import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { Font, fontStack } from "../types";

/**
 * Weight is pinned to 400 rather than inherited from the subtitle2 variant's
 * 500: now that cuts are chosen by descriptor, 500 would let font-matching
 * reach for a bold-italic file on a typeface that ships one.
 */
export const ByLine: FC<{ font?: Font; children: ReactNode }> = ({
  font,
  children,
}) => (
  <Typography
    variant="subtitle2"
    sx={{
      fontFamily: fontStack(font),
      fontWeight: 400,
      fontStyle: "italic",
      color: "text.secondary",
      mb: 1,
    }}
  >
    {children}
  </Typography>
);
