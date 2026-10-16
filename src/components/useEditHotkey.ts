import { RefObject, useEffect, useState } from "react";

/**
 * @generated
 * Press "e" over a flow text block to start editing it. Returns the hover
 * handlers the block's wrapper spreads on itself; the document-level keydown
 * only exists while that wrapper is hovered, so a page of blocks costs one
 * listener at most. Absolute objects never see this — they are not wrapped
 * by Editable, and their text is edited through the object viewer.
 */
export const useEditHotkey = (
  ref: RefObject<HTMLElement>,
  enabled: boolean,
  onEdit: () => void,
) => {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!enabled || !hovered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "e" || e.metaKey || e.ctrlKey || e.altKey) return;
      // Never steal the key from typing — another block's editor, a menu's
      // typeahead, any focused field.
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) ||
          target.closest(".MuiModal-root") !== null)
      ) {
        return;
      }
      // The pointer can leave without a mouseleave — reflow slides content,
      // a menu backdrop swallows the exit — so the live :hover is the truth.
      if (!ref.current?.matches(":hover")) return;
      e.preventDefault();
      onEdit();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enabled, hovered, ref, onEdit]);

  return {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
  };
};
