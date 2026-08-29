import { FC } from "react";
import { PageComponent } from "../types";
import { renderLeaf } from "./renderLeaf";
import { Editable } from "./Editable";

export const Block: FC<{ pageId: string; component: PageComponent }> = ({
  pageId,
  component,
}) => (
  <Editable pageId={pageId} component={component}>
    {renderLeaf(component)}
  </Editable>
);
