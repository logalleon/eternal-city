import { FC, useContext, useState } from "react";
import type { DragEvent as ReactDragEvent } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import { CompareArrows, Lock, LockOpen } from "@mui/icons-material";
import IconButton from "@mui/material/IconButton";
import { PageComponent, PageSide, componentLabel } from "../types";
import { crossesFold } from "../utils";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../store/Document";
import {
  Mode,
  UserInterfaceActionTypes,
  UserInterfaceContext,
  UserInterfaceDispatchContext,
  UserInterfaceState,
} from "../store/UserInterface";

/**
 * @generated
 * The only route back into an absolute object, and its layer stack. Out-of-flow
 * blocks can't be clicked on the page, so each page lists its absolute objects
 * here. A chip selects (click again to deselect); the selected chip offers
 * delete, and a lock beside it that removes the delete affordance until
 * unlocked — positioned art is slow to rebuild and easy to lose to a stray
 * click. Chips also carry a z-level (their 1-based position, level 1 = bottom)
 * and can be dragged to re-order — the array order in the document *is* the
 * stacking order. Editing-mode chrome.
 *
 * An object that crosses the fold is marked, because its other half sits on the
 * facing page where there is nothing to click. It stays listed here only: the
 * facing page's viewer would need a second, foreign kind of chip that couldn't
 * be re-ordered or deleted with the same page-scoped actions.
 */
export const ObjectViewer: FC<{
  pageId: string;
  components: PageComponent[];
  /** This page's side of its facing pair — which trim edge is the fold. */
  side: PageSide.Left | PageSide.Right;
  /** Names the page a spanning object reaches onto. */
  facingLabel?: string;
  /** @generated — One chip per line, for the rail beside a single page. */
  stacked?: boolean;
}> = ({ pageId, components, side, facingLabel, stacked = false }) => {
  const { mode, selectedComponentId } =
    useContext<UserInterfaceState>(UserInterfaceContext);
  const { pageSize } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const uiDispatch = useContext(UserInterfaceDispatchContext);

  // Preview order while dragging, committed to the store on drop.
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [previewIds, setPreviewIds] = useState<string[]>([]);

  if (components.length === 0 || mode !== Mode.EditingMode) return null;

  const ids =
    previewIds.length === components.length
      ? previewIds
      : components.map((component) => component.id);
  const byId = new Map(components.map((component) => [component.id, component]));

  const select = (componentId: string) =>
    uiDispatch({
      type: UserInterfaceActionTypes.SET_SELECTED_COMPONENT,
      payload: selectedComponentId === componentId ? null : componentId,
    });

  const remove = (componentId: string) =>
    dispatch({
      type: DocumentActionTypes.REMOVE_COMPONENT,
      payload: { pageId, componentId },
    });

  // undefined rather than false, so an unlocked object serializes exactly as
  // one that was never locked.
  const setLocked = (componentId: string, locked: boolean | undefined) =>
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: { pageId, componentId, changes: { locked } },
    });

  const move = (from: number, to: number): string[] => {
    const next = [...ids];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    return next;
  };

  const onDragStart = (componentId: string) => (e: ReactDragEvent<HTMLDivElement>) => {
    e.dataTransfer.effectAllowed = "move";
    setDraggingId(componentId);
  };

  const onDragOver = (index: number) => (e: ReactDragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (!draggingId) return;
    const from = ids.indexOf(draggingId);
    if (from < 0 || from === index) return;
    setPreviewIds(move(from, index));
  };

  // Drop fires before dragend when the drag lands on a chip; commit is
  // idempotent, so the dragend follow-up is harmless and covers drags that
  // end outside any chip.
  const commit = () => {
    if (previewIds.length > 0) {
      dispatch({
        type: DocumentActionTypes.REORDER_ABSOLUTE_COMPONENTS,
        payload: { pageId, orderedIds: previewIds },
      });
    }
    setDraggingId(null);
    setPreviewIds([]);
  };

  return (
    <Box className={`object-viewer${stacked ? " object-viewer--stacked" : ""}`}>
      {ids.map((id, index) => {
        const component = byId.get(id);
        if (!component) return null;
        const selected = selectedComponentId === id;
        const spans = crossesFold(component, pageSize, side);
        const locked = component.locked === true;
        return (
          // The chip and its lock toggle travel together through the wrap.
          <span key={id} className="object-viewer__row">
            <Chip
              size="small"
              className={draggingId === id ? "is-dragging" : undefined}
              draggable
              icon={spans ? <CompareArrows /> : undefined}
              title={
                spans
                  ? `Crosses the fold onto ${facingLabel ?? "the facing page"}`
                  : locked
                    ? "Locked — unlock to delete"
                    : undefined
              }
              label={`${index + 1} · ${componentLabel(component)}`}
              variant={selected ? "filled" : "outlined"}
              onClick={() => select(id)}
              onDelete={selected && !locked ? () => remove(id) : undefined}
              onDragStart={onDragStart(id)}
              onDragOver={onDragOver(index)}
              onDrop={(e) => {
                e.preventDefault();
                commit();
              }}
              onDragEnd={commit}
            />
            {selected && (
              <IconButton
                size="small"
                aria-label={locked ? "unlock object" : "lock object"}
                title={
                  locked
                    ? "Unlock — deleting becomes possible again"
                    : "Lock — protects from accidental delete"
                }
                onClick={() => setLocked(id, locked ? undefined : true)}
              >
                {locked ? (
                  <LockOpen fontSize="small" />
                ) : (
                  <Lock fontSize="small" />
                )}
              </IconButton>
            )}
          </span>
        );
      })}
    </Box>
  );
};