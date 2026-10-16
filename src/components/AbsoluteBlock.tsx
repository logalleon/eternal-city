import { FC, useContext, useRef } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import Box from "@mui/material/Box";
import {
  AbsolutePosition,
  ComponentType,
  GesturePreview,
  PageComponent,
  PAGE_SPECS,
  isTextBlock,
  withPreview,
} from "../types";
import { renderLeaf } from "./renderLeaf";
import { InlineTextField } from "./InlineTextField";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
  DocumentState,
} from "../store/Document";
import {
  Mode,
  UserInterfaceContext,
  UserInterfaceState,
} from "../store/UserInterface";
import { blendOf, cssLengthToIn, pxToInches } from "../utils";
import { BlockContextMenu } from "./menus/BlockContextMenu";
import { useAbsoluteMenu } from "./useAbsoluteMenu";

/**
 * @generated
 * A block taken out of the page flow. It renders at its `position` (inches
 * from the page's top-left trim corner) and is inert — pointer-events none —
 * unless it is the UI store's selected component, which only the object
 * viewer can make it. Selected, it can be dragged and — if it is an image —
 * resized, and right-clicked for its tools (BlockContextMenu: centering, and
 * for text its typography and "Edit text", which swaps the leaf for the same
 * inline field the flow uses). There is no action that moves a component
 * between pages.
 *
 * The in-flight gesture lives on `Spread`, not here, because a cross-fold
 * object is drawn twice and the facing page's half has to move in step. Still
 * one dispatch per gesture, on release.
 */
export const AbsoluteBlock: FC<{
  pageId: string;
  component: PageComponent;
  /** 1-based z-level among the page's absolute objects; 1 is the bottom. */
  zIndex: number;
  preview: GesturePreview | null;
  onPreview: (preview: GesturePreview | null) => void;
}> = ({ pageId, component, zIndex, preview, onPreview }) => {
  const { mode, selectedComponentId } =
    useContext<UserInterfaceState>(UserInterfaceContext);
  const { pageSize } = useContext<DocumentState>(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const selected =
    mode === Mode.EditingMode && selectedComponentId === component.id;
  /**
   * A locked object stays selectable — you have to select it to unlock it —
   * but it does not move or resize. Lock started as delete protection only,
   * which made it a half-lock: the object it was protecting could still be
   * dragged off its place by a stray press, and re-placing art by eye is the
   * slow part to redo. The reducer refuses the same changes, so this is the
   * affordance and not the enforcement.
   */
  const locked = component.locked === true;
  const isImage = component.componentType === ComponentType.Image;
  // @generated — The field owns the pointer while open: the drag handlers'
  // preventDefault would otherwise stop the press from placing the caret.
  const editing = selected && isTextBlock(component) && component.editing;
  const movable = selected && !locked && !editing;

  // This block's own in-flight gesture, if the active one is its. Everything
  // renders from `live` so the committed and previewed paths can't diverge.
  const mine = preview?.componentId === component.id ? preview : null;
  const live = withPreview(component, preview);

  const dragOrigin = useRef<{
    x: number;
    y: number;
    startX: number;
    startY: number;
    /** Rendered size at grab time, in inches — makes the clamp size-aware. */
    w: number;
    h: number;
  } | null>(null);

  const position = live.position ?? { x: 0, y: 0 };

  const resizeOrigin = useRef<{
    leftX: number;
    w0: number;
    s0: number;
  } | null>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const scale =
    (live.componentType === ComponentType.Image ? live.scale : undefined) ?? 1;

  const pageW = cssLengthToIn(PAGE_SPECS[pageSize].width);
  const pageH = cssLengthToIn(PAGE_SPECS[pageSize].height);

  const menu = useAbsoluteMenu({ pageId, component, pageSize, blockRef });

  /**
   * @generated
   * The box shrink-wraps its leaf, so a textarea dropped in would open at
   * its default twenty columns and re-wrap the copy. Freeze the box at the
   * leaf's width for the field's lifetime so it edits on the same lines.
   */
  const editWidth = useRef<number | null>(null);

  const setEditing = (editing: boolean) => {
    const rect = blockRef.current?.getBoundingClientRect();
    editWidth.current = editing && rect ? pxToInches(rect.width) : null;
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: { pageId, componentId: component.id, changes: { editing } },
    });
  };

  const saveText = (text: string) => {
    editWidth.current = null;
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: {
        pageId,
        componentId: component.id,
        changes: { text, editing: false },
      },
    });
  };

  /**
   * @generated
   * Off-page is allowed — overspill past trim is exactly what the cutting
   * crop takes off, so an image may hang past any edge. The one hard rule:
   * at least MIN_ON_PAGE of the object stays on its own page in each axis,
   * so it remains visible, grabbable, and never fully lands on a neighbor.
   */
  const MIN_ON_PAGE = 0.25;
  const clamp = (
    p: AbsolutePosition,
    w: number,
    h: number
  ): AbsolutePosition => ({
    x: Math.min(Math.max(MIN_ON_PAGE - w, p.x), pageW - MIN_ON_PAGE),
    y: Math.min(Math.max(MIN_ON_PAGE - h, p.y), pageH - MIN_ON_PAGE),
  });

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    // Primary button only: a right-click is the menu's, and capturing it
    // would turn the reach for a menu row into a drag.
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = blockRef.current?.getBoundingClientRect();
    dragOrigin.current = {
      x: position.x,
      y: position.y,
      startX: e.clientX,
      startY: e.clientY,
      // Rendered size at grab time — what makes the clamp size-aware.
      w: rect ? pxToInches(rect.width) : 0,
      h: rect ? pxToInches(rect.height) : 0,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const origin = dragOrigin.current;
    if (!origin) return;
    onPreview({
      componentId: component.id,
      position: clamp(
        {
          x: origin.x + pxToInches(e.clientX - origin.startX),
          y: origin.y + pxToInches(e.clientY - origin.startY),
        },
        origin.w,
        origin.h
      ),
    });
  };

  const onPointerUp = () => {
    const final = mine?.position;
    dragOrigin.current = null;
    onPreview(null);
    if (final) {
      dispatch({
        type: DocumentActionTypes.UPDATE_COMPONENT,
        payload: {
          pageId,
          componentId: component.id,
          changes: { position: final },
        },
      });
    }
  };

  const MIN_SCALE = 0.05;
  const MAX_SCALE = 4;

  /**
   * @generated
   * Proportional resize for selected images. Ratio-based: record the rendered
   * width and current scale at grab time, then scale′ = s₀ · w′/w₀ — no
   * stored natural size needed, and the ratio can't drift because the leaf's
   * height is always auto. stopPropagation keeps the grab from becoming a
   * move-drag.
   */
  const onResizeDown = (e: ReactPointerEvent<HTMLElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = blockRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeOrigin.current = {
      leftX: rect.left,
      w0: Math.max(pxToInches(rect.width), 0.01),
      s0: scale,
    };
  };

  const onResizeMove = (e: ReactPointerEvent<HTMLElement>) => {
    const origin = resizeOrigin.current;
    if (!origin) return;
    // The right edge may run past trim — that overspill is crop, not error.
    // Lower bound keeps the sliver on the page (see clamp); upper bound is
    // just the scale cap expressed in width.
    const minW = Math.max(0.25, MIN_ON_PAGE - position.x);
    const maxW = origin.w0 * (MAX_SCALE / origin.s0);
    const w = Math.min(
      Math.max(pxToInches(e.clientX - origin.leftX), minW),
      maxW
    );
    onPreview({
      componentId: component.id,
      // Unchanged by a resize, but the preview carries the whole placement so
      // the facing page's half never has to fall back to the store.
      position,
      scale: Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, origin.s0 * (w / origin.w0))
      ),
    });
  };

  const onResizeUp = () => {
    const final = mine?.scale;
    resizeOrigin.current = null;
    onPreview(null);
    if (final !== undefined) {
      dispatch({
        type: DocumentActionTypes.UPDATE_COMPONENT,
        payload: {
          pageId,
          componentId: component.id,
          changes: { scale: final },
        },
      });
    }
  };

  return (
    <>
      <Box
        ref={blockRef}
        className={`absolute-block${selected ? " is-selected" : ""}${
          locked ? " is-locked" : ""
        }`}
        style={
          {
            left: `${position.x}in`,
            top: `${position.y}in`,
            ...(editing && editWidth.current !== null
              ? { width: `${editWidth.current}in` }
              : {}),
            // No width cap: an image may overspill trim in either direction,
            // and the print crop takes the excess off.
            // Locked keeps the object inert, exactly like an unselected one:
            // taking the pointer only to ignore it would swallow clicks meant
            // for whatever sits beneath.
            pointerEvents: movable || editing ? "auto" : "none",
            // Stacks within .page-absolute (layer 2 of the reserved scale),
            // never against the guides or cross-fold layers.
            zIndex,
            // @generated — On this box, not the img: the z-index makes this
            // the stacking context, and a blend set inside it would only see
            // its own transparent backdrop.
            mixBlendMode: blendOf(component),
          } as CSSProperties
        }
        onPointerDown={movable ? onPointerDown : undefined}
        onPointerMove={movable ? onPointerMove : undefined}
        onPointerUp={movable ? onPointerUp : undefined}
        onContextMenu={movable ? menu.open : undefined}
        // Same second route as Editable, for the trackpad crowd. A double-click
        // is two motionless presses, so the drag path commits nothing.
        onDoubleClick={movable ? menu.open : undefined}
      >
        {/* `live` already carries the in-flight placement, so the leaf renders
          the gesture without anything being dispatched per move. */}
        {editing && isTextBlock(live) ? (
          <InlineTextField
            component={live}
            keepMargin={false}
            onSave={saveText}
            onCancel={() => setEditing(false)}
          />
        ) : (
          renderLeaf(live)
        )}
        {movable && isImage && (
          <span
            className="absolute-block__handle"
            onPointerDown={onResizeDown}
            onPointerMove={onResizeMove}
            onPointerUp={onResizeUp}
          />
        )}
      </Box>
      {/* Beside the Box, not inside it: React events bubble through portals,
          so a press on a menu row would otherwise reach the drag handlers. */}
      {movable && (
        <BlockContextMenu
          pageId={pageId}
          component={component}
          position={menu.menuPosition}
          onClose={menu.close}
          onEdit={isTextBlock(component) ? () => setEditing(true) : undefined}
          onCenter={menu.center}
          onRemove={menu.remove}
        />
      )}
    </>
  );
};
