import { FC, ReactNode } from "react";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";

/**
 * @generated — A menu row that holds a control rather than a command: it
 * must not close the menu, a double-click in the control must not read as
 * "edit this block", and the arrow keys are the control's to step, not
 * MenuList's to move focus.
 */
export const ControlRow: FC<{ label: string; children: ReactNode }> = ({
  label,
  children,
}) => (
  <MenuItem
    disableRipple
    onClick={(e) => e.stopPropagation()}
    onDoubleClick={(e) => e.stopPropagation()}
    onKeyDown={(e) => e.stopPropagation()}
    sx={{ cursor: "default", "&:hover": { background: "transparent" } }}
  >
    <ListItemText sx={{ mr: 2 }}>{label}</ListItemText>
    {children}
  </MenuItem>
);
