import { FC, useContext } from "react";
import { ComponentType, TextBlock } from "../types";
import { DocumentContext } from "../store/Document";
import { typographyOf } from "./blockStyle";
import { Heading } from "./Heading";
import { Body } from "./Body";
import { ByLine } from "./ByLine";

/**
 * @generated
 * The text leaves, with the block's typography resolved through its linked
 * style. A component rather than a branch of renderLeaf because resolving
 * needs the styles map from context, and renderLeaf is a plain function. The
 * three leaves are untouched: they already take the fields as overrides.
 */
export const TextLeaf: FC<{ component: TextBlock }> = ({ component }) => {
  const { styles } = useContext(DocumentContext);
  const { font, fontSize, color, lineHeight } = typographyOf(component, styles);
  const { highlight, align, text } = component;
  const overrides = { font, fontSize, color, lineHeight, highlight, align };

  switch (component.componentType) {
    case ComponentType.Title:
      return (
        <Heading titleType={component.titleType} {...overrides}>
          {text}
        </Heading>
      );
    case ComponentType.Byline:
      return <ByLine {...overrides}>{text}</ByLine>;
    default:
      return <Body {...overrides}>{text}</Body>;
  }
};
