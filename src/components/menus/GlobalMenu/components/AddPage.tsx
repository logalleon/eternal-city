import { Add } from "@mui/icons-material";
import { Dispatch, useContext } from "react";
import {
  DocumentActions,
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
  DocumentState,
} from "../../../../store/Document";

const TEMP_ID = "temp";

export const AddPage = () => {
  const documentState = useContext<DocumentState>(DocumentContext);
  const documentDispatch = useContext<Dispatch<DocumentActions>>(
    DocumentDispatchContext
  );

  const onClick = () => {
    documentDispatch({
      type: DocumentActionTypes.ADD_PAGE,
      payload: {
        id: TEMP_ID,
        number: documentState.numberOfPages + 1,
        components: [],
      },
    });
  };

  return (
    <button onClick={onClick} className="action-button">
      Add Page <Add />
    </button>
  );
};
