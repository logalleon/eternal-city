import { FC } from "react";
import { MAX_FONT_SIZE, MIN_FONT_SIZE } from "../../../types";
import { PxInput } from "../PxInput";

/**
 * @generated — Font size in px, clamped to [MIN_FONT_SIZE, MAX_FONT_SIZE].
 * Empty = no override, so the leaf variant's size applies. Shared by the
 * global FontMenu (new-block default) and BlockContextMenu.
 */
export const FontSizeInput: FC<{
  value: number | undefined;
  onCommit: (size: number | undefined) => void;
}> = ({ value, onCommit }) => (
  <PxInput
    value={value}
    min={MIN_FONT_SIZE}
    max={MAX_FONT_SIZE}
    label="Size"
    onCommit={onCommit}
  />
);
