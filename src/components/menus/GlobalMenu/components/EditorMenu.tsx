import { useContext, useState } from "react";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Menu from "@mui/material/Menu";
import { FormatColorFill } from "@mui/icons-material";
import { ColorOptions } from "../../ColorOptions";
import { EditorPresets } from "./EditorPresets";
import {
  UserInterfaceActionTypes,
  UserInterfaceContext,
  UserInterfaceDispatchContext,
} from "../../../../store/UserInterface";

/**
 * @generated
 * The editor's own ink and paper — the app bar, the buttons, and the desk the
 * pages sit on. Nothing here touches the zine: the pages stay ink-on-paper and
 * print exactly as before. Persisted per machine (see editorStorage), so the
 * choice is waiting on the next launch.
 *
 * Reuses the block color picker: same swatches, same native input, and the
 * clear cell means "back to the default" the way it does for a block.
 */
export const EditorMenu = () => {
  const { editor } = useContext(UserInterfaceContext);
  const dispatch = useContext(UserInterfaceDispatchContext);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const close = () => setAnchorEl(null);

  const setInk = (ink: string | undefined) =>
    dispatch({
      type: UserInterfaceActionTypes.SET_EDITOR_COLORS,
      payload: { ink },
    });
  const setPaper = (paper: string | undefined) =>
    dispatch({
      type: UserInterfaceActionTypes.SET_EDITOR_COLORS,
      payload: { paper },
    });

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<FormatColorFill fontSize="small" />}
        aria-label="editor colors"
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        Editor
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={close}>
        <EditorPresets />
        <Divider />
        <ColorOptions
          label="Text"
          clearLabel="Default"
          value={editor.ink}
          onSelect={setInk}
        />
        <Divider />
        <ColorOptions
          label="Background"
          clearLabel="Default"
          value={editor.paper}
          onSelect={setPaper}
        />
      </Menu>
    </>
  );
};
