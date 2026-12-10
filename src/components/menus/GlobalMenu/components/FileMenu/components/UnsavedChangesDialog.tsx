import { FC } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";

/** What would discard unsaved work if it went ahead. */
export type GuardedAction = "close" | "open" | "new";

const PROMPT: Record<GuardedAction, string> = {
  close: "Save changes before closing?",
  open: "Save changes before opening another document?",
  new: "Save changes before starting a new document?",
};

/** Resolves a guarded action: save first, discard, or stay put. */
export const UnsavedChangesDialog: FC<{
  action: GuardedAction | null;
  onSave: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}> = ({ action, onSave, onDiscard, onCancel }) => (
  <Dialog open={action !== null} onClose={onCancel}>
    <DialogContent>
      <DialogContentText>{action && PROMPT[action]}</DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onSave}>Save</Button>
      <Button color="warning" onClick={onDiscard}>
        Discard
      </Button>
      <Button onClick={onCancel}>Cancel</Button>
    </DialogActions>
  </Dialog>
);
