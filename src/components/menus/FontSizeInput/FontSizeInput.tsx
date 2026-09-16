import { FC, useEffect, useState } from "react";
import TextField from "@mui/material/TextField";
import {
  clampFontSize,
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
} from "../../../types";

/**
 * @generated — Free-input font size, clamped to [MIN_FONT_SIZE, MAX_FONT_SIZE]
 * (4–64 px). Empty = no override, so the leaf variant's size applies — the
 * placeholder says so.
 *
 * A value already inside the range commits as it is typed or stepped, so the
 * block resizes live and a menu closing under the field can't lose the
 * change. Out-of-range and empty wait for blur or Enter: "1" on the way to
 * "12" is not a request for 4px.
 *
 * Shared by the global FontMenu (new-block default) and BlockContextMenu.
 */
export const FontSizeInput: FC<{
  value: number | undefined;
  onCommit: (size: number | undefined) => void;
}> = ({ value, onCommit }) => {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));

  // Re-sync when the committed value changes elsewhere — undo, load, redo.
  useEffect(() => {
    setDraft(value === undefined ? "" : String(value));
  }, [value]);

  const change = (next: string) => {
    setDraft(next);
    const parsed = Number(next.trim());
    if (
      next.trim() !== "" &&
      Number.isInteger(parsed) &&
      parsed >= MIN_FONT_SIZE &&
      parsed <= MAX_FONT_SIZE &&
      parsed !== value
    ) {
      onCommit(parsed);
    }
  };

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed === "") {
      setDraft("");
      if (value !== undefined) onCommit(undefined);
      return;
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      // The clamp is visible: the committed value replaces what was typed.
      const clamped = clampFontSize(parsed);
      setDraft(String(clamped));
      onCommit(clamped);
    } else {
      setDraft(value === undefined ? "" : String(value));
    }
  };

  return (
    <TextField
      size="small"
      type="number"
      variant="outlined"
      aria-label="font size (px)"
      title={`Size (px), ${MIN_FONT_SIZE}–${MAX_FONT_SIZE}. Empty = default`}
      placeholder="Auto"
      value={draft}
      onChange={(e) => change(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        }
        if (e.key === "Escape") {
          setDraft(value === undefined ? "" : String(value));
        }
      }}
      slotProps={{ htmlInput: { min: MIN_FONT_SIZE, max: MAX_FONT_SIZE } }}
      sx={{
        width: 84,
        // Match the 28px toolbars it sits in, not TextField small's 40px.
        "& .MuiOutlinedInput-root": { height: 32 },
        "& .MuiInputBase-input": { px: 1, py: 0 },
      }}
    />
  );
};
