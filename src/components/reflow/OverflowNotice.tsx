import { useContext } from "react";
import Button from "@mui/material/Button";
import {
  DocumentActionTypes,
  DocumentDispatchContext,
} from "../../store/Document";
import { ReflowContext } from "./ReflowContext";

/**
 * @generated
 * Shown under the document when reflow ran out of pages. Deliberately an
 * offer, not an automatic ADD_PAGES: a sheet is four physical pages, and
 * growing the zine is the author's call.
 */
export const OverflowNotice = () => {
  const { layout } = useContext(ReflowContext);
  const dispatch = useContext(DocumentDispatchContext);
  const count = layout?.overflow.length ?? 0;
  if (count === 0) return null;

  return (
    <div className="reflow-notice">
      <span>
        {count === 1 ? "1 block runs" : `${count} blocks run`} past the last
        page.
      </span>
      <Button
        size="small"
        variant="outlined"
        onClick={() => dispatch({ type: DocumentActionTypes.ADD_PAGES })}
      >
        Add a sheet
      </Button>
    </div>
  );
};
