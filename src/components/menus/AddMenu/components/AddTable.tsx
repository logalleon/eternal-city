import { FC, useContext } from "react";
import MenuItem from "@mui/material/MenuItem";
import { v4 } from "uuid";
import {
  ComponentType,
  DEFAULT_TABLE_COLUMNS,
  DEFAULT_TABLE_ROWS,
} from "../../../../types";
import { blankCells } from "../../../../utils";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";

/**
 * @generated — An empty grid at the default shape, with the font stamped the
 * way AddText does it. Not `editing`: there is no single field to open — the
 * author clicks a cell.
 */
export const AddTable: FC<{
  pageId: string;
  afterComponentId?: string;
  onAdded: () => void;
}> = ({ pageId, afterComponentId, onAdded }) => {
  const dispatch = useContext(DocumentDispatchContext);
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
          editing: false,
          componentType: ComponentType.Table,
          cells: blankCells(DEFAULT_TABLE_ROWS, DEFAULT_TABLE_COLUMNS),
          font: newBlockFont,
          fontSize: newBlockFontSize,
        },
      },
    });
    onAdded();
  };

  return <MenuItem onClick={onClick}>Add Table</MenuItem>;
};
