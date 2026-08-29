import { FC, useContext } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import { PageComponent, componentLabel } from "../types";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../store/Document";
import {
  Mode,
  UserInterfaceActionTypes,
  UserInterfaceContext,
  UserInterfaceDispatchContext,
  UserInterfaceState,
} from "../store/UserInterface";

/**
 * @generated
 * The only route back into an absolute object. Out-of-flow blocks can't be
 * clicked on the page, so each page lists its absolute objects here. A chip
 * selects (click again to deselect); the selected chip offers delete, since
 * an absolute object can only be moved or deleted. Editing-mode chrome.
 */
export const ObjectViewer: FC<{
  pageId: string;
  components: PageComponent[];
}> = ({ pageId, components }) => {
  const { mode, selectedComponentId } =
    useContext<UserInterfaceState>(UserInterfaceContext);
  const dispatch = useContext(DocumentDispatchContext);
  const uiDispatch = useContext(UserInterfaceDispatchContext);

  if (components.length === 0 || mode !== Mode.EditingMode) return null;

  const select = (componentId: string) =>
    uiDispatch({
      type: UserInterfaceActionTypes.SET_SELECTED_COMPONENT,
      payload: selectedComponentId === componentId ? null : componentId,
    });

  const remove = (componentId: string) =>
    dispatch({
      type: DocumentActionTypes.REMOVE_COMPONENT,
      payload: { pageId, componentId },
    });

  return (
    <Box className="object-viewer">
      {components.map((component) => {
        const selected = selectedComponentId === component.id;
        return (
          <Chip
            key={component.id}
            size="small"
            label={componentLabel(component)}
            variant={selected ? "filled" : "outlined"}
            onClick={() => select(component.id)}
            onDelete={selected ? () => remove(component.id) : undefined}
          />
        );
      })}
    </Box>
  );
};