import { FC, KeyboardEvent, useContext, useState } from "react";
import TextField from "@mui/material/TextField";
import { TextBlock } from "../types";
import { DocumentContext } from "../store/Document";
import { leafSx, leafStyle, typographyOf } from "./blockStyle";

/**
 * @generated
 * Tab is a character here, not a focus move: the browser default would blur
 * the field, and blur saves and closes the editor. Inserted through the input
 * (execCommand) rather than by writing `value` — that keeps the native undo
 * stack working and fires the change event the draft already follows. Renders
 * as a real tab in both field and leaf, which share leafSx's `pre-wrap`.
 */
const insertTab = (e: KeyboardEvent<HTMLDivElement>) => {
  e.preventDefault();
  document.execCommand("insertText", false, "\t");
};

/**
 * @generated
 * The inline editor a text block swaps to while `editing`. Shared by Editable
 * (in flow) and AbsoluteBlock (out of flow) so both edit as the leaf prints.
 *
 * Edit the block as it will print: the leaf's whole typography, not just its
 * face. Size and leading used to fall through to body1, which read better but
 * re-wrapped the copy — a heading edited at body size is three lines where
 * the printed one is two, so the author was laying out against a page that
 * doesn't exist. The field and the leaf take their numbers from the same
 * table (blockStyle).
 *
 * The override goes on the InputBase root, where the family is declared; the
 * input is `font: inherit` and follows. MUI's own padding is zeroed on both,
 * because a standard field's 4px/5px is height the rendered block doesn't
 * have. The underline is absolutely positioned, so it costs nothing and stays.
 *
 * Alignment is repeated on the input: text-align inherits everywhere except
 * into a form control, which the UA stylesheet resets to `start`, so a
 * centred heading would edit flush left and its lines would land elsewhere.
 *
 * The highlighter is left off: a marker behind a field's underline reads as a
 * filled input, and it changes no geometry.
 */
export const InlineTextField: FC<{
  component: TextBlock;
  /** Bottom margin is flow spacing; an absolute object owns its placement. */
  keepMargin?: boolean;
  onSave: (text: string) => void;
  onCancel: () => void;
}> = ({ component, keepMargin = true, onSave, onCancel }) => {
  const [draft, setDraft] = useState(component.text);
  const { styles } = useContext(DocumentContext);
  const style = leafStyle(component);
  // Resolved through the block's style, exactly as TextLeaf does.
  const typography = typographyOf(component, styles);
  return (
    <TextField
      fullWidth
      multiline
      autoFocus
      variant="standard"
      value={draft}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => onSave(draft)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          onSave(draft);
        }
        if (e.key === "Escape") onCancel();
        if (e.key === "Tab") insertTab(e);
      }}
      sx={(theme) => ({
        mb: keepMargin ? style.mb : 0,
        "& .MuiInputBase-root": {
          ...theme.typography[style.variant],
          ...leafSx(style, typography),
          padding: 0,
        },
        "& .MuiInputBase-input": {
          padding: 0,
          ...(typography.align !== undefined
            ? { textAlign: typography.align }
            : {}),
        },
      })}
    />
  );
};
