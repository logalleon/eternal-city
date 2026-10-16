import { FC, PropsWithChildren, useContext, useMemo, useState } from "react";
import { DocumentContext } from "../../store/Document";
import { ReflowContext, ReflowContextValue } from "./ReflowContext";
import { ReflowMeasurer } from "./ReflowMeasurer";
import { ReflowLayout, buildStream } from "./reflow";

/**
 * @generated
 * Owns the derived pagination. Wraps everything that renders pages — the
 * live Document and the print twin both — so screen and export always agree
 * on which page a block lands on. The previous layout is kept while a
 * re-measure is in flight; Page resolves ids against the live index, so a
 * stale beat never shows stale content.
 */
export const ReflowProvider: FC<PropsWithChildren> = ({ children }) => {
  const { pages } = useContext(DocumentContext);
  const [layout, setLayout] = useState<ReflowLayout | null>(null);
  const stream = useMemo(() => buildStream(pages), [pages]);
  const index = useMemo(
    () => new Map(stream.entries.map((entry) => [entry.component.id, entry])),
    [stream],
  );
  const value = useMemo<ReflowContextValue>(
    () => ({ layout, index }),
    [layout, index],
  );

  return (
    <ReflowContext.Provider value={value}>
      {children}
      <ReflowMeasurer stream={stream} onLayout={setLayout} />
    </ReflowContext.Provider>
  );
};
