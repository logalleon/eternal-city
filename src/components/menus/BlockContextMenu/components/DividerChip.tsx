import { FC } from "react";
import Box from "@mui/material/Box";
import {
  DEFAULT_DIVIDER_STYLE,
  DEFAULT_DIVIDER_THICKNESS,
  Divider,
} from "../../../../types";
import { INK } from "../../../../theme";

/**
 * @generated — The rule as it is currently drawn, at chip size. The Color and
 * Style rows both show it, because either change is only legible as the line
 * itself. Thickness is capped so a heavy rule still fits the chip.
 */
export const DividerChip: FC<{ component: Divider }> = ({ component }) => (
  <Box
    sx={{
      width: 22,
      height: 16,
      display: "flex",
      alignItems: "center",
    }}
  >
    <Box
      sx={{
        width: "100%",
        borderTop: `${Math.min(
          component.thickness ?? DEFAULT_DIVIDER_THICKNESS,
          6,
        )}px ${component.style ?? DEFAULT_DIVIDER_STYLE} ${
          component.color ?? INK
        }`,
      }}
    />
  </Box>
);
