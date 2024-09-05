import { AddToPhotos } from "@mui/icons-material";
import { AddTitle, AddText } from "./components";
import { useState } from "react";

export const AddMenu = () => {
  const [hidden, setHidden] = useState(true);

  const onClick = () => setHidden(!hidden);

  return (
    <div className="add-menu">
      <button onClick={onClick} className="action-button">
        Add <AddToPhotos />
      </button>
      <div className={`add-menu-options ${hidden ? "hidden" : ""}`}>
        <AddTitle />
        <AddText />
      </div>
    </div>
  );
};
