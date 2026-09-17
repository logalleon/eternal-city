import { FC } from "react";
import { FlowComponent } from "../types";
import { renderLeaf } from "./renderLeaf";
import { Editable } from "./Editable";

export const Block: FC<{ pageId: string; component: FlowComponent }> = ({
  pageId,
  component,
}) => (
  <Editable pageId={pageId} component={component}>
    {renderLeaf(component, pageId)}
  </Editable>
);
