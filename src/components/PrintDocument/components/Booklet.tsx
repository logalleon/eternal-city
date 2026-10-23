import { useContext } from "react";
import { DocumentContext } from "../../../store/Document";
import { impose } from "../../../utils";
import { SheetFace } from "../../SheetFace";
import { sheetPageRule } from "../printHelpers";

/**
 * @generated
 * The half-fold zine, imposed: each sheet face is landscape paper carrying two
 * pages butted at the fold, front face then back, outermost sheet first. Print
 * double-sided, fold the stack in half, staple. The face is the same component
 * the on-screen sheet view draws, so the proof and the output cannot drift.
 */
export const Booklet = () => {
  const { pages, pageSize } = useContext(DocumentContext);
  return (
    <>
      <style>{sheetPageRule(pageSize)}</style>
      {impose(pages).map(({ left, right }) => (
        <SheetFace
          key={`${left.id}:${right.id}`}
          left={left}
          right={right}
          className="print-sheet"
        />
      ))}
    </>
  );
};
