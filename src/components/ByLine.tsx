import { FC, ReactNode } from "react";
import Typography from "@mui/material/Typography";

export const ByLine: FC<{ children: ReactNode }> = ({ children }) => (
  <Typography
    variant="subtitle2"
    sx={{
      fontFamily: "SouvenirItalic, SouvenirRegular, Georgia, serif",
      fontStyle: "italic",
      color: "text.secondary",
      mb: 1,
    }}
  >
    {children}
  </Typography>
);
