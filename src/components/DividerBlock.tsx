import { CSSProperties, FC } from "react";
import {
  DEFAULT_DIVIDER_PADDING,
  DEFAULT_DIVIDER_STYLE,
  DEFAULT_DIVIDER_THICKNESS,
  Divider,
} from "../types";
import { INK } from "../theme";

/**
 * @generated
 * The Divider leaf. The padding goes on a wrapper rather than as margin on
 * the rule so the number the author typed is the number on the page — flow
 * margins collapse into their neighbours, padding does not. The band is also
 * the right-click target; `_page.scss` guarantees it a minimum hit height
 * and keeps it above the insert zones that overlap its edges.
 */
export const DividerBlock: FC<{ component: Divider }> = ({ component }) => {
  const {
    padding = DEFAULT_DIVIDER_PADDING,
    thickness = DEFAULT_DIVIDER_THICKNESS,
    style = DEFAULT_DIVIDER_STYLE,
    color = INK,
  } = component;
  return (
    <div
      className="divider"
      style={{ "--divider-padding": `${padding}px` } as CSSProperties}
    >
      {/* Plain hr, not MUI — this is document content, not chrome. */}
      <hr
        style={{
          borderTopWidth: thickness,
          borderTopStyle: style,
          borderTopColor: color,
        }}
      />
    </div>
  );
};
