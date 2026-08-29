import { ComponentType, PageComponent } from "../types";
import { Heading } from "./Heading";
import { Body } from "./Body";
import { ByLine } from "./ByLine";

/**
 * @generated
 * Pick the leaf renderer for a block's `componentType`. Shared by Block (in
 * flow) and AbsoluteBlock (out of flow), so both render identical content.
 */
export const renderLeaf = (component: PageComponent) => {
  switch (component.componentType) {
    case ComponentType.Title:
      return <Heading titleType={component.titleType}>{component.text}</Heading>;
    case ComponentType.Byline:
      return <ByLine>{component.text}</ByLine>;
    case ComponentType.Text:
    default:
      return <Body>{component.text}</Body>;
  }
};