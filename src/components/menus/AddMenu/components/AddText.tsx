import { FC, useContext } from "react";
import MenuItem from "@mui/material/MenuItem";
import { v4 } from "uuid";
import { ComponentType } from "../../../../types";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";

export const AddText: FC<{
  pageId: string;
  afterComponentId?: string;
  onAdded: () => void;
}> = ({ pageId, afterComponentId, onAdded }) => {
  const dispatch = useContext(DocumentDispatchContext);
  // Stamped, not inherited: changing the document's font later leaves this
  // block alone.
  const { newBlockFont, newBlockFontSize } = useContext(DocumentContext);

  const onClick = () => {
    dispatch({
      type: DocumentActionTypes.ADD_COMPONENT,
      payload: {
        pageId,
        afterComponentId,
        component: {
          id: v4(),
          index: 0,
          editing: true,
          componentType: ComponentType.Text,
          text: "Body text",
          font: newBlockFont,
          fontSize: newBlockFontSize,
        },
      },
    });
    onAdded();
  };

  return <MenuItem onClick={onClick}>Add Text</MenuItem>;
};
