import { AbsolutePosition, ComponentType, PageComponent } from "./document";

/**
 * @generated
 * An absolute object's in-flight position and scale during a drag or resize.
 *
 * Held by `Spread` rather than by either store: it is not a setting and it is
 * not the artifact, so under the document/UI split it belongs in neither, and a
 * dispatch per pointermove would re-render every page in the zine. Spread is
 * the lowest common owner — the object's own page and the facing page that has
 * to keep its cross-fold half in step are both its children.
 */
export type GesturePreview = {
  componentId: string;
  position: AbsolutePosition;
  /** Only a resize sets this; a move leaves the committed scale alone. */
  scale?: number;
};

/**
 * @generated
 * The component as the gesture currently has it. Read by the object's own
 * `AbsoluteBlock` and by the facing page's `CrossFoldBlock`, so both halves of
 * a cross-fold object move together instead of one lagging at the committed
 * position.
 */
export const withPreview = (
  component: PageComponent,
  preview: GesturePreview | null,
): PageComponent => {
  if (!preview || preview.componentId !== component.id) return component;
  const moved = { ...component, position: preview.position };
  return preview.scale !== undefined &&
    moved.componentType === ComponentType.Image
    ? { ...moved, scale: preview.scale }
    : moved;
};
