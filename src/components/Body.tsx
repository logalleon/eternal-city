import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";

export const Body: FC<{ children: ReactNode }> = ({ children }) => (
  <Typography
    variant="body1"
    sx={{
      fontFamily: "SouvenirRegular, Georgia, serif",
      lineHeight: 1.4,
      mb: 1,
    }}
  >
    {children}
  </Typography>
);
