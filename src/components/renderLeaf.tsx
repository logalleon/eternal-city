import { ComponentType, PageComponent } from "../types";
import { Heading } from "./Heading";
import { Body } from "./Body";
import { ByLine } from "./ByLine";
import { ImageBlock } from "./ImageBlock";

/**
 * @generated
 * Pick the leaf renderer for a block's `componentType`. Shared by Block (in
 * flow) and AbsoluteBlock (out of flow), so both render identical content.
 */
export const renderLeaf = (component: PageComponent) => {
  switch (component.componentType) {
    case ComponentType.Title:
      return (
        <Heading titleType={component.titleType} font={component.font}>
          {component.text}
        </Heading>
      );
    case ComponentType.Byline:
      return <ByLine font={component.font}>{component.text}</ByLine>;
    case ComponentType.Image:
      return <ImageBlock component={component} />;
    case ComponentType.Text:
    default:
      // `font` is read per case rather than once up front: it doesn't exist on
      // Image, so it's only reachable after the discriminant narrows.
      return <Body font={component.font}>{component.text}</Body>;
  }
};