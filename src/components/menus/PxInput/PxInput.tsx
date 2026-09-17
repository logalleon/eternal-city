import { FC, useEffect, useState } from "react";
import TextField from "@mui/material/TextField";

/**
 * @generated — Free-input px value, clamped to [min, max]. Empty = no
 * override, so the block's default applies — the placeholder says so.
 *
 * A value already inside the range commits as it is typed or stepped, so the
 * block updates live and a menu closing under the field can't lose the
 * change. Out-of-range and empty wait for blur or Enter: "1" on the way to
 * "12" is not a request for the minimum.
 *
 * Swallows arrow keys and typing so the MenuList around it doesn't read them
 * as navigation.
 *
 * @generated — `precision` above 0 turns it into a fractional input (a
 * line-height multiple, say): values round to that many decimals instead of
 * to a whole number, `step` is only the spinner's increment, and `unit` names
 * what the number is in the tooltip — empty for unitless.
 */
export const PxInput: FC<{
  value: number | undefined;
  min: number;
  max: number;
  label: string;
  /** What empty means — the block's default, when it has a number for it. */
  placeholder?: string;
  /** The spinner's increment. Default 1. */
  step?: number;
  /** Decimals a value is rounded to. Default 0 = whole numbers. */
  precision?: number;
  /** Shown in the tooltip. Default "px"; pass "" for a unitless value. */
  unit?: string;
  onCommit: (value: number | undefined) => void;
}> = ({
  value,
  min,
  max,
  label,
  placeholder = "Auto",
  step = 1,
  precision = 0,
  unit = "px",
  onCommit,
}) => {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));

  // Re-sync when the committed value changes elsewhere — undo, load, redo.
  useEffect(() => {
    setDraft(value === undefined ? "" : String(value));
  }, [value]);

  const round = (n: number) => Number(n.toFixed(precision));
  const clamp = (n: number) => Math.min(max, Math.max(min, round(n)));

  const change = (next: string) => {
    setDraft(next);
    const parsed = Number(next.trim());
    if (
      next.trim() !== "" &&
      Number.isFinite(parsed) &&
      round(parsed) === parsed &&
      parsed >= min &&
      parsed <= max &&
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
      const clamped = clamp(parsed);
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
      aria-label={unit === "" ? label : `${label} (${unit})`}
      title={`${
        unit === "" ? label : `${label} (${unit})`
      }, ${min}–${max}. Empty = default`}
      placeholder={placeholder}
      value={draft}
      onChange={(e) => change(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        }
        if (e.key === "Escape") {
          setDraft(value === undefined ? "" : String(value));
        }
      }}
      slotProps={{ htmlInput: { min, max, step } }}
      sx={{
        width: 84,
        // Match the 28px toolbars it sits in, not TextField small's 40px.
        "& .MuiOutlinedInput-root": { height: 32 },
        "& .MuiInputBase-input": { px: 1, py: 0 },
      }}
    />
  );
};
