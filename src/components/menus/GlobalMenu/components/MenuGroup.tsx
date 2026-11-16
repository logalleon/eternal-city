import { FC, PropsWithChildren } from "react";

/**
 * @generated
 * One ruled cell of the app bar: a tiny tracked label over its controls, with
 * a hairline on the right so the row reads as a table of departments rather
 * than a strip of buttons. Styled in _chrome.scss; `end` is the cell pushed
 * to the far edge, which rules its left instead.
 */
export const MenuGroup: FC<
  PropsWithChildren<{ label: string; end?: boolean }>
> = ({ label, end = false, children }) => (
  <div className={end ? "menu-group menu-group--end" : "menu-group"}>
    <span className="menu-group__label">{label}</span>
    <div className="menu-group__controls">{children}</div>
  </div>
);
