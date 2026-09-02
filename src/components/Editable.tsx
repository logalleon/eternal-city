import { FC, ReactNode, useContext, useRef, useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import { Edit, DeleteOutline, OpenWith } from "@mui/icons-material";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../store/Document";
import { Mode, UserInterfaceContext } from "../store/UserInterface";
import { FlowComponent, fontStack } from "../types";
import { pxToInches } from "../utils";
import { BlockFontMenu } from "./menus/BlockFontMenu";

/**
 * Wraps a rendered content block. In View mode it is inert. In Edit mode it
 * shows hover controls (edit / delete) and, while a block is being edited,
 * swaps the rendered block for an inline text field.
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
  const [hovered, setHovered] = useState(false);
  const [draft, setDraft] = useState(component.text);
  // The font menu's backdrop covers this block, so leaving has to be ignored
  // while it's open. Suppressing the leave rather than widening the show
  // condition is deliberate: on close the pointer is already inside, so no
  // mouseenter would fire to bring the toolbar back.
  const [fontMenuOpen, setFontMenuOpen] = useState(false);
  const editable = mode === Mode.EditingMode;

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
        // Edit in the block's own face rather than the chrome's. The override
        // goes on the InputBase root, which is where the family is declared —
        // the input itself is `font: inherit` and follows. Family only: size
        // and line-height still come from the body1 variant, so a heading is
        // still edited at body size.
        sx={{
          mb: 1,
          "& .MuiInputBase-root": { fontFamily: fontStack(component.font) },
        }}
      />
    );
  }

  return (
    <Box
      ref={ref}
      onMouseEnter={editable ? () => setHovered(true) : undefined}
      onMouseLeave={
        editable && !fontMenuOpen ? () => setHovered(false) : undefined
      }
      onDoubleClick={editable ? () => setEditing(true) : undefined}
      sx={{ position: "relative" }}
    >
      {children}
      {editable && hovered && (
        <Box
          sx={{
            position: "absolute",
            top: -4,
            right: -4,
            display: "flex",
            gap: 0.25,
            background: "var(--paper)",
            border: "1px solid var(--hairline)",
          }}
        >
          <IconButton size="small" onClick={() => setEditing(true)}>
            <Edit fontSize="small" />
          </IconButton>
          <BlockFontMenu
            pageId={pageId}
            component={component}
            onOpenChange={setFontMenuOpen}
          />
          <IconButton
            size="small"
            onClick={makeAbsolute}
            aria-label="make absolute"
          >
            <OpenWith fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={remove}>
            <DeleteOutline fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};
