import { RefObject, useContext, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { PageComponent, PageSize } from "../types";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../store/Document";
import { Axis, centeredPosition, objectSizeIn } from "../utils";
import type { MenuPosition } from "./menus/BlockContextMenu";

/**
 * @generated
 * The context menu of an absolute object: where it was summoned, and the
 * commands that need the measured element — centering reads the rendered
 * size off `blockRef`, so it lives beside the ref's owner rather than in the
 * menu. Mirrors what Editable does for flow blocks.
 */
export const useAbsoluteMenu = ({
  pageId,
  component,
  pageSize,
  blockRef,
}: {
  pageId: string;
  component: PageComponent;
  pageSize: PageSize;
  blockRef: RefObject<HTMLElement>;
}) => {
  const dispatch = useContext(DocumentDispatchContext);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  const open = (e: ReactMouseEvent) => {
    e.preventDefault();
    setMenuPosition({ top: e.clientY, left: e.clientX });
  };

  const close = () => setMenuPosition(null);

  const center = (axis: Axis) => {
    if (!component.position) return;
    const size = objectSizeIn(component, blockRef.current);
    dispatch({
      type: DocumentActionTypes.UPDATE_COMPONENT,
      payload: {
        pageId,
        componentId: component.id,
        changes: {
          position: centeredPosition(component.position, size, pageSize, axis),
        },
      },
    });
  };

  const remove = () =>
    dispatch({
      type: DocumentActionTypes.REMOVE_COMPONENT,
      payload: { pageId, componentId: component.id },
    });

  return { menuPosition, open, close, center, remove };
};
