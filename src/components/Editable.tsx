import { FC, ReactNode, useContext, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../store/Document";
import { Mode, UserInterfaceContext } from "../store/UserInterface";
import { FlowComponent } from "../types";
import { pxToInches } from "../utils";
import { leafSx, leafStyle } from "./blockStyle";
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
  component: FlowComponent;
  children: ReactNode;
}> = ({ pageId, component, children }) => {
  const { mode } = useContext(UserInterfaceContext);
  const dispatch = useContext(DocumentDispatchContext);
  const ref = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(component.text);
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

  const save = () =>
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: {
        pageId,
        componentId: component.id,
        changes: { text: draft, editing: false },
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
        position: {
          x: Math.max(0, pxToInches(rect.left - frameRect.left)),
          y: Math.max(0, pxToInches(rect.top - frameRect.top)),
        },
      },
    });
  };

  if (editable && component.editing) {
    const style = leafStyle(component);
    return (
      <TextField
        fullWidth
        multiline
        autoFocus
        variant="standard"
        value={draft}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            save();
          }
          if (e.key === "Escape") setEditing(false);
        }}
        /**
         * Edit the block as it will print: the leaf's whole typography, not
         * just its face. Size and leading used to fall through to body1, which
         * read better but re-wrapped the copy — a heading edited at body size
         * is three lines where the printed one is two, so the author was
         * laying out against a page that doesn't exist. The field and the leaf
         * now take their numbers from the same table (blockStyle).
         *
         * The override goes on the InputBase root, where the family is
         * declared; the input is `font: inherit` and follows. MUI's own
         * padding is zeroed on both, because a standard field's 4px/5px is
         * height the rendered block doesn't have. The underline is absolutely
         * positioned, so it costs nothing and stays.
         *
         * The highlighter is still left off: a marker behind a field's
         * underline reads as a filled input, and it changes no geometry.
         */
        sx={(theme) => ({
          mb: style.mb,
          "& .MuiInputBase-root": {
            ...theme.typography[style.variant],
            ...leafSx(style, component),
            padding: 0,
          },
          "& .MuiInputBase-input": { padding: 0 },
        })}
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
      sx={{
        position: "relative",
        // Double-click is a gesture here, not a word selection. View mode
        // keeps the text selectable — it's the reading copy.
        userSelect: editable ? "none" : undefined,
        // Dotted, so it can't be mistaken for the page's solid trim edge.
        // Divided by the zoom like the resize handle: it's chrome, not art.
        ...(menuPosition && {
          outline: "calc(1px / var(--view-scale, 1)) dotted var(--accent)",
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
          onEdit={() => setEditing(true)}
          onMakeAbsolute={makeAbsolute}
          onRemove={remove}
        />
      )}
    </Box>
  );
};
