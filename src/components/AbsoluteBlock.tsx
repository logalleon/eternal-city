import { FC, useContext, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import Box from "@mui/material/Box";
import {
  AbsolutePosition,
  PageComponent,
  PAGE_SPECS,
} from "../types";
import { renderLeaf } from "./renderLeaf";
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
import { cssLengthToIn, pxToInches } from "../utils";

/**
 * @generated
 * A block taken out of the page flow. It renders at its `position` (inches
 * from the page's top-left trim corner) and is inert — pointer-events none —
 * unless it is the UI store's selected component, which only the object
 * viewer can make it. Selected, it can be dragged within its own page and do
 * nothing else: there is no action that moves a component between pages, and
 * make-absolute already closed the text editor for good.
 */
export const AbsoluteBlock: FC<{
  pageId: string;
  component: PageComponent;
}> = ({ pageId, component }) => {
  const { mode, selectedComponentId } =
    useContext<UserInterfaceState>(UserInterfaceContext);
  const { pageSize } = useContext<DocumentState>(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);
  const selected = mode === Mode.EditingMode && selectedComponentId === component.id;

  // Live position during the drag; committed to the store on release so the
  // reducer isn't dispatching per pointermove.
  const [dragPosition, setDragPosition] = useState<AbsolutePosition | null>(
    null,
  );
  const dragOrigin = useRef<{
    x: number;
    y: number;
    startX: number;
    startY: number;
  } | null>(null);

  const position = dragPosition ?? component.position ?? { x: 0, y: 0 };

  // Keep the object on its own page — a sliver stays grabbable, and it can
  // never be dragged over a facing page.
  const clamp = (p: AbsolutePosition): AbsolutePosition => ({
    x: Math.min(Math.max(0, p.x), cssLengthToIn(PAGE_SPECS[pageSize].width) - 0.25),
    y: Math.min(Math.max(0, p.y), cssLengthToIn(PAGE_SPECS[pageSize].height) - 0.25),
  });

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = {
      x: position.x,
      y: position.y,
      startX: e.clientX,
      startY: e.clientY,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const origin = dragOrigin.current;
    if (!origin) return;
    setDragPosition(
      clamp({
        x: origin.x + pxToInches(e.clientX - origin.startX),
        y: origin.y + pxToInches(e.clientY - origin.startY),
      }),
    );
  };

  const onPointerUp = () => {
    const final = dragPosition;
    dragOrigin.current = null;
    setDragPosition(null);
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

  return (
    <Box
      className={`absolute-block${selected ? " is-selected" : ""}`}
      style={
        {
          left: `${position.x}in`,
          top: `${position.y}in`,
          // Never wider than the paper left of the right trim edge.
          maxWidth: `calc(var(--page-width) - ${position.x}in)`,
          pointerEvents: selected ? "auto" : "none",
        } as CSSProperties
      }
      onPointerDown={selected ? onPointerDown : undefined}
      onPointerMove={selected ? onPointerMove : undefined}
      onPointerUp={selected ? onPointerUp : undefined}
    >
      {renderLeaf(component)}
    </Box>
  );
};