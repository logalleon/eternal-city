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
import { DocumentContext } from "../store/Document";
import { ReflowContext, StreamEntry, insertionBefore } from "./reflow";
import { AddMenu, PaperMenu } from "./menus";
import { Block } from "./Block";
import { AbsoluteBlock } from "./AbsoluteBlock";
import { CrossFoldBlock } from "./CrossFoldBlock";
import { ObjectViewer } from "./ObjectViewer";
import { PageFolio } from "./PageFolio";
import { PageGuides } from "./PageGuides";
import { ShowThrough } from "./ShowThrough";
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
  const { layout, index } = useContext(ReflowContext);
  const { pages, columns, firstPageNumber } = useContext(DocumentContext);
  const { id, number, components, paper } = page;
  const { mode, showBleed, showThrough } = ui;
  const editing = mode === Mode.EditingMode;
  // Absolute objects stay in `components` but leave the flow — they render
  // into their own layer and lose their insert zones. Images are always
  // absolute, so only text blocks and dividers ever reach the flow.
  const own = components.filter(
    (component): component is FlowComponent => !isAbsolute(component),
  );
  // @generated — What this page displays: the reflow layout's assignment when
  // it has one (interiors), this page's own blocks otherwise (covers, or
  // before the first measure). Ids resolve through the live index so a
  // measure that trails the document by a beat never shows stale content, and
  // own blocks the layout hasn't met yet render in place until it catches up.
  const placedIds = layout?.pages[id];
  const flow: StreamEntry[] = placedIds
    ? placedIds
        .map((componentId) => index.get(componentId))
        .filter(
          (entry): entry is StreamEntry =>
            entry !== undefined && !isAbsolute(entry.component),
        )
        .concat(
          own
            .filter((component) => !layout.placed.has(component.id))
            .map((component) => ({ ownerPageId: id, component })),
        )
    : own.map((component) => ({ ownerPageId: id, component }));
  // @generated — The top insert zone means "before the first displayed
  // block", which for a page opening with carried-in content is a slot on the
  // *owner* page — top of this page's array would land after everything
  // carried in.
  const topInsert = (flow.length > 0 &&
    insertionBefore(pages, flow[0].component.id)) || { pageId: id };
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
      facingLabel={facing && pageLabel(facing.number, firstPageNumber)}
      stacked={railed}
    />
  );

  return (
    <div className="page-unit">
      {railed && <aside className="page-rail">{objectViewer}</aside>}
      {/* Positioned frame so the guides can anchor to the page box alone,
          without the footer, and without becoming multi-column flow content. */}
      <div className="page-frame" style={{ backgroundColor: paper }}>
        {/* @generated — First, so it paints under every reserved layer; the
            multiply blend (see _proof.scss) keeps it under the flow text too. */}
        {showThrough && <ShowThrough number={number} />}
        <div className={`page columns-${columns} ${SIDE_CLASS[side]}`}>
          {editing && (
            <AddMenu
              pageId={topInsert.pageId}
              afterComponentId={topInsert.afterComponentId}
            />
          )}
          {/* Dispatches target the owner page, where the block's data lives;
              `displayPageId` is only for the one gesture that cares where the
              block is *shown* — making it absolute pins it to this page. */}
          {flow.map(({ ownerPageId, component }) => (
            <Fragment key={component.id}>
              <Block
                pageId={ownerPageId}
                displayPageId={id}
                component={component}
              />
              {editing && (
                <AddMenu
                  pageId={ownerPageId}
                  afterComponentId={component.id}
                />
              )}
            </Fragment>
          ))}
        </div>
        <PageFolio number={number} />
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
        {editing && <PaperMenu page={page} />}
        <div className="page-label">{pageLabel(number, firstPageNumber)}</div>
      </div>
    </div>
  );
};
