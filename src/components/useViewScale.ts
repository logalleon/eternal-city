import { RefObject, useEffect, useState } from "react";
import { PageSize } from "../types";
import { pageSizePx, spreadWidthPx } from "../utils";
import { PageView, Zoom } from "../store/UserInterface";

/** Breathing room either side of a fitted spread. */
const GUTTER_PADDING = 48;

/**
 * @generated
 * Vertical chrome above and below a single page: the spread's top margin
 * (64px, see _spread.scss) plus the footer and a little air. All of it sits
 * inside the zoomed canvas, so it scales with the page and counts toward
 * the fit.
 */
const VERTICAL_PADDING = 112;

/**
 * How far the document has to shrink for the current view to fit on screen.
 *
 * A two-up Letter spread is 17in — about 1632px — so it overflows most
 * viewports at true size. Side-by-side and sheet views fit the spread's width
 * (a sheet face is exactly a spread wide). Single view
 * fits the page's height as well, because a Letter page is 11in tall and a
 * single page's whole point is to be seen at once. Only ever shrinking,
 * since blowing a page up past true size is not something an author asked
 * for.
 *
 * The one custom hook in the codebase, and deliberately so: element measurement
 * is not reducer work, and store access still goes through useContext directly.
 */
export const useViewScale = (
  containerRef: RefObject<HTMLElement>,
  pageSize: PageSize,
  pageView: PageView,
  zoom: Zoom,
): number => {
  const [available, setAvailable] = useState({ w: 0, h: 0 });
  const fitting = zoom === Zoom.Fit;

  useEffect(() => {
    const element = containerRef.current;
    if (!element || !fitting) return;

    // Height is what the viewport leaves below the sticky bar, not the
    // container's own — it grows with its content. offsetTop is the bar's
    // height because nothing above the container is positioned.
    const measure = () =>
      setAvailable({
        w: element.clientWidth,
        h: window.innerHeight - element.offsetTop,
      });

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    // The observer sees width changes; a taller window changes nothing it
    // watches, so that comes from the window itself.
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, fitting]);

  if (!fitting || !available.w) return 1;
  const width = available.w - GUTTER_PADDING;
  if (pageView !== PageView.Single) {
    return Math.min(1, width / spreadWidthPx(pageSize));
  }
  const page = pageSizePx(pageSize);
  return Math.min(
    1,
    width / page.w,
    (available.h - VERTICAL_PADDING) / page.h,
  );
};
