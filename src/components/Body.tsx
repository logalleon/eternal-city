import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";
import { Font, fontStack } from "../types";

export const Body: FC<{ font?: Font; children: ReactNode }> = ({
  font,
  children,
}) => (
  <Typography
    variant="body1"
    sx={{
      fontFamily: fontStack(font),
      lineHeight: 1.4,
      mb: 1,
    }}
  >
    {children}
  </Typography>
);
