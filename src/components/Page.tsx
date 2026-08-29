import { FC, Fragment, useContext } from "react";
import {
  PageSide,
  Page as PageType,
  isAbsolute,
  pageLabel,
} from "../types";
import { AddMenu } from "./menus";
import { Block } from "./Block";
import { AbsoluteBlock } from "./AbsoluteBlock";
import { ObjectViewer } from "./ObjectViewer";
import { PageGuides } from "./PageGuides";
import {
  Mode,
  UserInterfaceContext,
  UserInterfaceState,
} from "../store/UserInterface";

/**
 * Facing pages butt at the gutter with a single hairline between them. Because
 * `.page` is border-box, zeroing the gutter-side border width leaves the outer
 * box exactly `--page-width`, so the pair still measures `--spread-width`.
 */
const SIDE_CLASS: Record<PageSide, string> = {
  [PageSide.Left]: "page--left",
  [PageSide.Right]: "page--right",
  [PageSide.Solo]: "",
};

export const Page: FC<{ page: PageType; side: PageSide }> = ({
  page,
  side,
}) => {
  const ui = useContext<UserInterfaceState>(UserInterfaceContext);
  const { id, number, components } = page;
  const { columns, mode, showBleed } = ui;
  const editing = mode === Mode.EditingMode;
  // Absolute objects stay in `components` but leave the flow — they render
  // into their own layer and lose their insert zones.
  const flow = components.filter((component) => !isAbsolute(component));
  const absoluteObjects = components.filter(isAbsolute);

  return (
    <div className="page-unit">
      {/* Positioned frame so the guides can anchor to the page box alone,
          without the footer, and without becoming multi-column flow content. */}
      <div className="page-frame">
        <div className={`page columns-${columns} ${SIDE_CLASS[side]}`}>
          {editing && <AddMenu pageId={id} />}
          {flow.map((component) => (
            <Fragment key={component.id}>
              <Block pageId={id} component={component} />
              {editing && (
                <AddMenu pageId={id} afterComponentId={component.id} />
              )}
            </Fragment>
          ))}
        </div>
        {absoluteObjects.length > 0 && (
          <div className="page-absolute">
            {absoluteObjects.map((component) => (
              <AbsoluteBlock key={component.id} pageId={id} component={component} />
            ))}
          </div>
        )}
        {showBleed && <PageGuides side={side} />}
      </div>

      <div className="page-footer">
        <ObjectViewer pageId={id} components={absoluteObjects} />
        <div className="page-label">{pageLabel(number)}</div>
      </div>
    </div>
  );
};
