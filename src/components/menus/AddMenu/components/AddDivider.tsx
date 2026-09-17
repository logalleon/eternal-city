import { FC, useContext } from "react";
import MenuItem from "@mui/material/MenuItem";
import { v4 } from "uuid";
import { ComponentType } from "../../../../types";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../../../../store/Document";

/**
 * @generated — Inserted with every field absent, so it renders at the
 * defaults until the author reaches for the context menu. Not `editing`:
 * there is no text to open a field on.
 */
export const AddDivider: FC<{
  pageId: string;
  afterComponentId?: string;
  onAdded: () => void;
}> = ({ pageId, afterComponentId, onAdded }) => {
  const dispatch = useContext(DocumentDispatchContext);

  const onClick = () => {
    dispatch({
      type: DocumentActionTypes.ADD_COMPONENT,
      payload: {
        pageId,
        afterComponentId,
        component: {
          id: v4(),
          index: 0,
          editing: false,
          componentType: ComponentType.Divider,
        },
      },
    });
    onAdded();
  };

  return <MenuItem onClick={onClick}>Add Divider</MenuItem>;
};
