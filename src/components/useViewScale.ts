import { RefObject, useEffect, useState } from "react";
import { PageSize } from "../types";
import { spreadWidthPx } from "../utils";
import { PageView, Zoom } from "../store/UserInterface";

/** Breathing room either side of a fitted spread. */
const GUTTER_PADDING = 48;

/**
 * How far the document has to shrink for the current spread to fit on screen.
 *
 * A two-up Letter spread is 17in — about 1632px — so it overflows most
 * viewports at true size. This measures the container and returns a scale
 * factor; only ever shrinking, since blowing a page up past true size is not
 * something an author asked for.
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
  const [available, setAvailable] = useState(0);
  const fitting = zoom === Zoom.Fit && pageView === PageView.SideBySide;

  useEffect(() => {
    const element = containerRef.current;
    if (!element || !fitting) return;

    const observer = new ResizeObserver(([entry]) =>
      setAvailable(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [containerRef, fitting]);

  if (!fitting || !available) return 1;
  return Math.min(1, (available - GUTTER_PADDING) / spreadWidthPx(pageSize));
};
