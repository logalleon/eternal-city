import { FlowComponent, Page, isAbsolute } from "../../types";

/** Slots 1–2 are the covers; only interiors take part in reflow. */
const COVER_SLOTS = 2;

/** A flow block together with the page whose `components` array holds it. */
export type StreamEntry = { ownerPageId: string; component: FlowComponent };

/**
 * @generated
 * The interior pages' flow blocks laid end to end in slot order. `ownStart`
 * marks where each page's own blocks begin, which is the reflow invariant:
 * a block may be pushed *forward* past its owner by earlier overflow, but is
 * never pulled backward onto an earlier page — page composition is authored,
 * not balanced.
 */
export type FlowStream = {
  entries: StreamEntry[];
  /** Interior page ids, slot order. */
  pageIds: string[];
  /** Index into `entries` where each interior page's own blocks begin. */
  ownStart: number[];
};

export const buildStream = (pages: Page[]): FlowStream => {
  const entries: StreamEntry[] = [];
  const pageIds: string[] = [];
  const ownStart: number[] = [];
  for (const page of pages.slice(COVER_SLOTS)) {
    pageIds.push(page.id);
    ownStart.push(entries.length);
    for (const component of page.components) {
      if (!isAbsolute(component)) {
        entries.push({
          ownerPageId: page.id,
          component: component as FlowComponent,
        });
      }
    }
  }
  return { entries, pageIds, ownStart };
};

/**
 * @generated
 * What interior page `i` may display: carry-in from earlier pages plus its own
 * blocks — never a later page's, which is the no-pull-forward clamp. `cuts[i]`
 * is where page i's display begins in the stream.
 */
export const candidatesFor = (
  stream: FlowStream,
  cuts: number[],
  i: number,
): StreamEntry[] => {
  const end =
    i + 1 < stream.pageIds.length
      ? Math.max(stream.ownStart[i + 1], cuts[i])
      : stream.entries.length;
  return stream.entries.slice(cuts[i], end);
};

/**
 * @generated
 * The measured pagination. `pages` maps every interior page id to the block
 * ids it displays, in order; `placed` is the union, so a page can spot a
 * block the layout hasn't met yet (just inserted) and show it in place until
 * the next measure lands. `overflow` is the ids past the end of the last
 * interior page — still displayed there, but flagged so the author can add a
 * sheet.
 */
export type ReflowLayout = {
  pages: Record<string, string[]>;
  placed: Set<string>;
  overflow: string[];
};

/** `cuts` has one entry per interior page plus a final cut past the last. */
export const layoutFromCuts = (
  stream: FlowStream,
  cuts: number[],
): ReflowLayout => {
  const pages: Record<string, string[]> = {};
  const last = stream.pageIds.length - 1;
  stream.pageIds.forEach((pageId, i) => {
    const end = i < last ? cuts[i + 1] : stream.entries.length;
    pages[pageId] = stream.entries
      .slice(cuts[i], end)
      .map((entry) => entry.component.id);
  });
  return {
    pages,
    placed: new Set(stream.entries.map((entry) => entry.component.id)),
    overflow: stream.entries
      .slice(cuts[stream.pageIds.length] ?? stream.entries.length)
      .map((entry) => entry.component.id),
  };
};

/**
 * @generated
 * Where an insert must land to appear immediately before `componentId` in the
 * reading flow — its owner page, after its predecessor in that page's array.
 * The top insert zone of a page that opens with carried-in blocks needs this:
 * "top of this page's array" would land the new block after everything
 * carried in.
 */
export const insertionBefore = (
  pages: Page[],
  componentId: string,
): { pageId: string; afterComponentId?: string } | undefined => {
  for (const page of pages) {
    const at = page.components.findIndex((c) => c.id === componentId);
    if (at === -1) continue;
    return at === 0
      ? { pageId: page.id }
      : { pageId: page.id, afterComponentId: page.components[at - 1].id };
  }
  return undefined;
};
