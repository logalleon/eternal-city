import { CSSProperties, useContext, useRef } from "react";
import { toSpreads } from "../types";
import { DocumentContext, DocumentState } from "../store/Document";
import {
  UserInterfaceContext,
  UserInterfaceState,
} from "../store/UserInterface";
import { Spread } from "./Spread";
import { OverflowNotice } from "./reflow";
import { useViewScale } from "./useViewScale";

export const Document = () => {
  const { pages, pageSize } = useContext<DocumentState>(DocumentContext);
  const { pageView, zoom } = useContext<UserInterfaceState>(
    UserInterfaceContext,
  );
  // Measured on the outer element and applied to the inner one: scaling the
  // element you measure feeds its own width back into the calculation.
  const containerRef = useRef<HTMLDivElement>(null);
  const scale = useViewScale(containerRef, pageSize, pageView, zoom);

  return (
    <div className="document" ref={containerRef}>
      <div
        className="document-canvas"
        style={{ "--view-scale": String(scale) } as CSSProperties}
      >
        {toSpreads(pages).map((spread) => (
          <Spread key={spread[0].id} pages={spread} />
        ))}
      </div>
      {/* Outside the canvas so it renders unscaled — it is chrome, not art. */}
      <OverflowNotice />
    </div>
  );
};
