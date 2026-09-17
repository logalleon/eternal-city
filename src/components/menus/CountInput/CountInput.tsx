import { FC, useEffect, useState } from "react";
import TextField from "@mui/material/TextField";

/**
 * @generated — A required whole number, clamped to [min, max]. The sibling of
 * PxInput for a count rather than a size, and different on purpose: PxInput
 * commits an in-range value as it's typed, which is right for a font size
 * and wrong for a row count — "1" on the way to "12" would truncate a table
 * to one row and throw away its contents. So this waits for blur or Enter,
 * and empty is not a value.
 *
 * Swallows arrow keys and typing so the MenuList around it doesn't read them
 * as navigation.
 */
export const CountInput: FC<{
  value: number;
  min: number;
  max: number;
  label: string;
  onCommit: (value: number) => void;
}> = ({ value, min, max, label, onCommit }) => {
  const [draft, setDraft] = useState(String(value));

  // Re-sync when the committed value changes elsewhere — undo, load, redo.
  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n)));

  const commit = () => {
    const parsed = Number(draft.trim());
    if (draft.trim() !== "" && Number.isFinite(parsed)) {
      // The clamp is visible: the committed value replaces what was typed.
      const clamped = clamp(parsed);
      setDraft(String(clamped));
      if (clamped !== value) onCommit(clamped);
    } else {
      setDraft(String(value));
    }
  };

  return (
    <TextField
      size="small"
      type="number"
      variant="outlined"
      aria-label={label}
      title={`${label}, ${min}–${max}`}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        }
        if (e.key === "Escape") {
          setDraft(String(value));
        }
      }}
      slotProps={{ htmlInput: { min, max } }}
      sx={{
        width: 84,
        // Match the 28px toolbars it sits in, not TextField small's 40px.
        "& .MuiOutlinedInput-root": { height: 32 },
        "& .MuiInputBase-input": { px: 1, py: 0 },
      }}
    />
  );
};
