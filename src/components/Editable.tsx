import { FC, ReactNode, useContext, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import Box from "@mui/material/Box";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../store/Document";
import { Mode, UserInterfaceContext } from "../store/UserInterface";
import { FlowComponent, isTextBlock } from "../types";
import { pxToInches } from "../utils";
import { InlineTextField } from "./InlineTextField";
import { useEditHotkey } from "./useEditHotkey";
import { BlockContextMenu, MenuPosition } from "./menus/BlockContextMenu";

/**
 * Wraps a rendered content block. In View mode it is inert. In Edit mode a
 * right-click or double-click opens the block's tools (BlockContextMenu),
 * and, while a block is being edited, the rendered block is swapped for an
 * inline text field.
 *
 * The wrapper element renders in *both* modes even though it only does
 * anything in Edit. Dropping it in View would let adjacent blocks' bottom
 * margins collapse with each other, so the two modes would paginate
 * differently — the preview has to match the page you authored.
 */
export const Editable: FC<{
  pageId: string;
  /**
   * @generated — Where reflow is showing the block, when that differs from
   * the page that owns it. Only the make-absolute gesture reads it: the
   * block pins to the page the author is looking at.
   */
  displayPageId?: string;
  component: FlowComponent;
  children: ReactNode;
}> = ({ pageId, displayPageId, component, children }) => {
  const { mode } = useContext(UserInterfaceContext);
  const dispatch = useContext(DocumentDispatchContext);
  const ref = useRef<HTMLDivElement>(null);
  // Where the context menu was summoned; null = closed. Doubles as the
  // "this is the block you're about to edit" flag for the outline below.
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const editable = mode === Mode.EditingMode;

  const openMenu = (e: ReactMouseEvent) => {
    e.preventDefault();
    setMenuPosition({ top: e.clientY, left: e.clientX });
  };

  const setEditing = (editing: boolean) =>
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: { pageId, componentId: component.id, changes: { editing } },
    });

  const hotkey = useEditHotkey(ref, editable && isTextBlock(component), () =>
    setEditing(true),
  );

  const save = (text: string) =>
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: {
        pageId,
        componentId: component.id,
        changes: { text, editing: false },
      },
    });

  const remove = () =>
    dispatch({
      type: DocumentActionTypes.REMOVE_COMPONENT,
      payload: { pageId, componentId: component.id },
    });

  /**
   * @generated
   * Take the block out of the flow, leaving it where it currently sits so it
   * doesn't jump. Measured against the page frame in viewport px, then undone
   * of the view zoom and converted to inches. One-way: from here the object
   * is only movable (via the object viewer) or deletable.
   */
  const makeAbsolute = () => {
    const el = ref.current;
    const frame = el?.closest(".page-frame");
    if (!el || !frame) return;
    const rect = el.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    dispatch({
      type: DocumentActionTypes.MAKE_COMPONENT_ABSOLUTE,
      payload: {
        pageId,
        componentId: component.id,
        // The position is measured against the page the block is displayed
        // on, so that is the page it must pin to — reflow may have carried it
        // forward of its owner.
        targetPageId: displayPageId ?? pageId,
        position: {
          x: Math.max(0, pxToInches(rect.left - frameRect.left)),
          y: Math.max(0, pxToInches(rect.top - frameRect.top)),
        },
      },
    });
  };

  if (editable && component.editing && isTextBlock(component)) {
    return (
      <InlineTextField
        component={component}
        onSave={save}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <Box
      ref={ref}
      onContextMenu={editable ? openMenu : undefined}
      // Double-click opens the same menu rather than editing outright: "Edit
      // text" is its first item, and the trackpad crowd has no right button.
      onDoubleClick={editable ? openMenu : undefined}
      // Hover + "e" edits a text block directly (useEditHotkey).
      {...hotkey}
      sx={{
        position: "relative",
        // Double-click is a gesture here, not a word selection. View mode
        // keeps the text selectable — it's the reading copy.
        userSelect: editable ? "none" : undefined,
        // Dotted, so it can't be mistaken for the page's solid trim edge.
        // Divided by the zoom like the resize handle: it's chrome, not art,
        // so it follows the editor's ink, never the page's.
        ...(menuPosition && {
          outline: "calc(1px / var(--view-scale, 1)) dotted var(--chrome-ink)",
          outlineOffset: "calc(2px / var(--view-scale, 1))",
        }),
      }}
    >
      {children}
      {editable && (
        <BlockContextMenu
          pageId={pageId}
          component={component}
          position={menuPosition}
          onClose={() => setMenuPosition(null)}
          onEdit={isTextBlock(component) ? () => setEditing(true) : undefined}
          // A divider or table has no intrinsic width, so out of the flow it
          // would collapse to nothing.
          onMakeAbsolute={isTextBlock(component) ? makeAbsolute : undefined}
          onRemove={remove}
        />
      )}
    </Box>
  );
};
