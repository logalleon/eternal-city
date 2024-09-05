import { VerticalSplit, ViewColumn } from "@mui/icons-material";

export const ColumnsMenu = () => {
  return (
    <div className="button-group">
      <button className="action-button">
        Two <VerticalSplit />
      </button>
      <button className="action-button">
        Three <ViewColumn />
      </button>
    </div>
  );
};
