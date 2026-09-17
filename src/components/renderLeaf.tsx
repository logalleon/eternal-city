import { ComponentType, PageComponent } from "../types";
import { TextLeaf } from "./TextLeaf";
import { ImageBlock } from "./ImageBlock";
import { DividerBlock } from "./DividerBlock";
import { TableBlock } from "./TableBlock";

/**
 * @generated
 * Pick the leaf renderer for a block's `componentType`. Shared by Block (in
 * flow) and AbsoluteBlock (out of flow), so both render identical content.
 * `pageId` is only for leaves that edit in place (Table); the out-of-flow
 * callers omit it and get an inert table, which neither can hold anyway.
 */
export const renderLeaf = (component: PageComponent, pageId?: string) => {
  switch (component.componentType) {
    case ComponentType.Image:
      return <ImageBlock component={component} />;
    case ComponentType.Divider:
      return <DividerBlock component={component} />;
    case ComponentType.Table:
      return <TableBlock component={component} pageId={pageId} />;
    case ComponentType.Title:
    case ComponentType.Byline:
    case ComponentType.Text:
    default:
      return <TextLeaf component={component} />;
  }
};
