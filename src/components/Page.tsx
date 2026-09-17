import { FC, Fragment, useContext } from "react";
import {
  FlowComponent,
  GesturePreview,
  PageSide,
  Page as PageType,
  foldSide,
  isAbsolute,
  pageLabel,
  withPreview,
} from "../types";
import { AddMenu } from "./menus";
import { Block } from "./Block";
import { AbsoluteBlock } from "./AbsoluteBlock";
import { CrossFoldBlock } from "./CrossFoldBlock";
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

/** Which trim edge the cross-fold clip leaves open — the gutter takes no bleed. */
const CROSSFOLD_CLASS: Record<PageSide.Left | PageSide.Right, string> = {
  [PageSide.Left]: "page-crossfold--left",
  [PageSide.Right]: "page-crossfold--right",
};

export const Page: FC<{
  page: PageType;
  side: PageSide;
  /** The other page of the facing pair, if there is one. */
  facing?: PageType;
  preview: GesturePreview | null;
  onPreview: (preview: GesturePreview | null) => void;
}> = ({ page, side, facing, preview, onPreview }) => {
  const ui = useContext<UserInterfaceState>(UserInterfaceContext);
  const { id, number, components } = page;
  const { columns, mode, showBleed } = ui;
  const editing = mode === Mode.EditingMode;
  // Absolute objects stay in `components` but leave the flow — they render
  // into their own layer and lose their insert zones. Images are always
  // absolute, so only text blocks and dividers ever reach the flow.
  const flow = components.filter(
    (component): component is FlowComponent => !isAbsolute(component),
  );
  const absoluteObjects = components.filter(isAbsolute);
  // Which of this page's trim edges is the fold. From the slot, not from
  // `side`, which collapses to Solo in stacked view — the cross-fold halves
  // must render identically in both views.
  const fold = foldSide(number);
  const facingObjects = facing?.components.filter(isAbsolute) ?? [];
  // @generated — Solo means stacked view, where the pages run down the screen
  // and a footer list is a scroll away from the object it selects. The viewer
  // rails the page's left edge instead, at the same height as the art.
  const railed = side === PageSide.Solo;
  const objectViewer = (
    <ObjectViewer
      pageId={id}
      components={absoluteObjects}
      side={fold}
      facingLabel={facing && pageLabel(facing.number)}
      stacked={railed}
    />
  );

  return (
    <div className="page-unit">
      {railed && <aside className="page-rail">{objectViewer}</aside>}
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
        {/* The facing page's halves. Rendered in every mode and both views,
            because this is artwork rather than chrome — which is also what
            makes each page independently printable at imposition time. Drawn
            unconditionally: the layer's clip, not a width test here, is what
            decides which of these are actually visible. */}
        {facingObjects.length > 0 && facing && (
          <div className={`page-crossfold ${CROSSFOLD_CLASS[fold]}`}>
            <div className="page-crossfold__origin">
              {facingObjects.map((component, index) => (
                <CrossFoldBlock
                  key={component.id}
                  component={withPreview(component, preview)}
                  ownerSide={foldSide(facing.number)}
                  zIndex={index + 1}
                />
              ))}
            </div>
          </div>
        )}
        {absoluteObjects.length > 0 && (
          <div className="page-absolute">
            {absoluteObjects.map((component, index) => (
              <AbsoluteBlock
                key={component.id}
                pageId={id}
                component={component}
                zIndex={index + 1}
                preview={preview}
                onPreview={onPreview}
              />
            ))}
          </div>
        )}
        {showBleed && <PageGuides side={side} />}
      </div>

      <div className="page-footer">
        {!railed && objectViewer}
        <div className="page-label">{pageLabel(number)}</div>
      </div>
    </div>
  );
};
