import { useContext } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { CropPortrait, VerticalSplit, ViewColumn } from "@mui/icons-material";
import { Columns } from "../../../../types";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
} from "../../../../store/Document";

export const ColumnsMenu = () => {
  const { columns } = useContext(DocumentContext);
  const dispatch = useContext(DocumentDispatchContext);

  const onChange = (_e: unknown, value: Columns | null) => {
    if (value) {
      dispatch({ type: DocumentActionTypes.SET_COLUMNS, payload: value });
    }
  };

  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={columns}
      onChange={onChange}
    >
      <ToggleButton value={Columns.One}>
        One <CropPortrait sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
      <ToggleButton value={Columns.Two}>
        Two <VerticalSplit sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
      <ToggleButton value={Columns.Three}>
        Three <ViewColumn sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};
