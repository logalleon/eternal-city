import { FC } from "react";
import {
  LINE_HEIGHT_STEP,
  MAX_LINE_HEIGHT,
  MIN_LINE_HEIGHT,
} from "../../../types";
import { PxInput } from "../PxInput";

/**
 * @generated — Line height as a unitless multiple of the font size, clamped
 * to [MIN_LINE_HEIGHT, MAX_LINE_HEIGHT]. Empty = no override, so the leaf
 * variant's leading applies. The sibling of FontSizeInput.
 */
export const LineHeightInput: FC<{
  value: number | undefined;
  onCommit: (lineHeight: number | undefined) => void;
}> = ({ value, onCommit }) => (
  <PxInput
    value={value}
    min={MIN_LINE_HEIGHT}
    max={MAX_LINE_HEIGHT}
    step={LINE_HEIGHT_STEP}
    precision={2}
    unit=""
    label="Line height"
    onCommit={onCommit}
  />
);
