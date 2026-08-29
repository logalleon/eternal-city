import { useContext } from "react";
import Button from "@mui/material/Button";
import { Add, Remove } from "@mui/icons-material";
import { PAGES_PER_SHEET } from "../../../../types";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";

/**
 * Page count moves a folded sheet at a time, because a stapled zine is always a
 * multiple of four pages. Removing is disabled at one sheet, which is what
 * keeps the covers on slots 1-2 permanently.
 */
export const PageCountMenu = () => {
  const { pages } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);

  const addPages = () => dispatch({ type: DocumentActionTypes.ADD_PAGES });
  const removePages = () =>
    dispatch({ type: DocumentActionTypes.REMOVE_PAGES });

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Add />}
        onClick={addPages}
      >
        Add Pages
      </Button>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Remove />}
        disabled={pages.length <= PAGES_PER_SHEET}
        onClick={removePages}
      >
        Remove Pages
      </Button>
    </>
  );
};
