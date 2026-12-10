import { FC } from "react";
import { FlowComponent } from "../types";
import { renderLeaf } from "./renderLeaf";
import { Editable } from "./Editable";

/**
 * `pageId` is the page whose array holds the block — every dispatch targets
 * it. `displayPageId` is the page reflow is showing the block on, which can
 * trail the owner when earlier content pushed it forward; it only matters to
 * the make-absolute gesture, which pins the block where the author sees it.
 */
export const Block: FC<{
  pageId: string;
  displayPageId?: string;
  component: FlowComponent;
}> = ({ pageId, displayPageId, component }) => (
  <Editable
    pageId={pageId}
    displayPageId={displayPageId}
    component={component}
  >
    {renderLeaf(component, pageId)}
  </Editable>
);
