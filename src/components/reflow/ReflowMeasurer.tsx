import {
  FC,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { DocumentContext } from "../../store/Document";
import { UserInterfaceContext } from "../../store/UserInterface";
import { pageGeometry } from "../../utils";
import { renderLeaf } from "../renderLeaf";
import {
  FlowStream,
  ReflowLayout,
  candidatesFor,
  layoutFromCuts,
} from "./reflow";

/**
 * @generated
 * How far past the page's content edge a block may measure before it counts
 * as not fitting. Covers sub-pixel rounding at the last column's edge; well
 * under a column gap, so a block genuinely in an overflow column is never
 * mistaken for fitting.
 */
const EDGE_TOLERANCE = 2;

/**
 * @generated
 * How many leading blocks of `box` fit inside its content area. The page is a
 * multicol box with `column-fill: auto`, so the browser has already done the
 * pagination: content past the page bottom lands in overflow columns beyond
 * the content edge. A block fits only if it neither starts past that edge nor
 * fragments across it — whole blocks move pages, they never split.
 */
const measureFit = (box: HTMLElement): number => {
  const style = getComputedStyle(box);
  const contentRight =
    box.getBoundingClientRect().right -
    parseFloat(style.borderRightWidth) -
    parseFloat(style.paddingRight);
  let fit = 0;
  for (const child of Array.from(box.children)) {
    const rect = child.getBoundingClientRect();
    const startsPast = rect.left > contentRight - EDGE_TOLERANCE;
    const spillsPast = rect.right > contentRight + EDGE_TOLERANCE;
    if (startsPast || spillsPast) break;
    fit += 1;
  }
  return fit;
};

type Pass = { token: object; step: number; cuts: number[] };

/**
 * @generated
 * The hidden page that paginates the flow. One interior page per step: its
 * candidates render into an off-screen box shaped exactly like a live page —
 * same classes, geometry properties, leaves and fonts — a layout effect reads
 * where the browser put them, records the cut, and advances. Every step runs
 * before paint, so consumers never show a half-measured document. When the
 * last page is cut the finished layout is published through `onLayout`.
 *
 * Re-measures from scratch whenever anything that changes flow layout does:
 * the stream itself, styles, page size, columns, or a web font finishing
 * load. Recomputing whole is what makes reflow reversible — shrink the text
 * back and the blocks come home.
 */
export const ReflowMeasurer: FC<{
  stream: FlowStream;
  onLayout: (layout: ReflowLayout) => void;
}> = ({ stream, onLayout }) => {
  const { pageSize, styles } = useContext(DocumentContext);
  const { columns } = useContext(UserInterfaceContext);
  const boxRef = useRef<HTMLDivElement>(null);
  const publishedRef = useRef<object | null>(null);
  const [fontsTick, setFontsTick] = useState(0);

  useEffect(() => {
    const remeasure = () => setFontsTick((tick) => tick + 1);
    document.fonts?.addEventListener("loadingdone", remeasure);
    return () => document.fonts?.removeEventListener("loadingdone", remeasure);
  }, []);

  // One token per set of inputs; a new token restarts the pass at page 0.
  const token = useMemo<object>(
    () => ({ stream, styles, pageSize, columns, fontsTick }),
    [stream, styles, pageSize, columns, fontsTick],
  );
  const [pass, setPass] = useState<Pass>({ token, step: 0, cuts: [0] });
  const stale = pass.token !== token;
  if (stale) setPass({ token, step: 0, cuts: [0] });

  const done = pass.step >= stream.pageIds.length;
  const candidates = useMemo(
    () => (stale || done ? [] : candidatesFor(stream, pass.cuts, pass.step)),
    [stale, done, stream, pass],
  );

  useLayoutEffect(() => {
    if (stale || done) return;
    let fit = 0;
    if (candidates.length > 0 && boxRef.current) {
      // At least one block, even when it alone overflows an empty page:
      // there is nowhere it fits better, and the floor is what guarantees
      // the pass always advances.
      fit = Math.min(
        Math.max(measureFit(boxRef.current), 1),
        candidates.length,
      );
    }
    setPass({
      token,
      step: pass.step + 1,
      cuts: [...pass.cuts, pass.cuts[pass.step] + fit],
    });
  }, [stale, done, candidates, token, pass]);

  useLayoutEffect(() => {
    if (stale || !done || publishedRef.current === token) return;
    publishedRef.current = token;
    onLayout(layoutFromCuts(stream, pass.cuts));
  }, [stale, done, token, stream, pass, onLayout]);

  if (stale || done) return null;
  return (
    <div
      className="reflow-measurer"
      aria-hidden
      style={pageGeometry(pageSize)}
    >
      <div ref={boxRef} className={`page columns-${columns}`}>
        {/* A plain positioned div stands in for Editable's wrapper, which
            contributes no margin of its own; insert zones cost zero height by
            design, so they are omitted. Leaves get no pageId — an inert table
            lays out the same as a live one. */}
        {candidates.map(({ component }) => (
          <div key={component.id} style={{ position: "relative" }}>
            {renderLeaf(component)}
          </div>
        ))}
      </div>
    </div>
  );
};
