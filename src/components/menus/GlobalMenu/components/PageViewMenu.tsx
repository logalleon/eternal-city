import { useContext } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { Article, MenuBook, Print } from "@mui/icons-material";
import {
  PageView,
  UserInterfaceActionTypes,
  UserInterfaceContext,
  UserInterfaceDispatchContext,
} from "../../../../store/UserInterface";

export const PageViewMenu = () => {
  const { pageView } = useContext(UserInterfaceContext);
  const dispatch = useContext(UserInterfaceDispatchContext);

  const onChange = (_e: unknown, value: PageView | null) => {
    if (value) {
      dispatch({
        type: UserInterfaceActionTypes.SET_PAGE_VIEW,
        payload: value,
      });
    }
  };

  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={pageView}
      onChange={onChange}
    >
      <ToggleButton value={PageView.Single}>
        Single <Article sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
      <ToggleButton value={PageView.SideBySide}>
        Spread <MenuBook sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
      <ToggleButton value={PageView.Sheet}>
        Sheet <Print sx={{ ml: 0.5 }} fontSize="small" />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};
