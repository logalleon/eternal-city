import { useContext } from "react";
import { pageLabel } from "../types";
import { DocumentContext } from "../store/Document";
import { impose, pageGeometry } from "../utils";
import { SheetFace } from "./SheetFace";

/** @generated — Faces come front, back, front, back…; pair them per sheet. */
const FACES_PER_SHEET = 2;

const FACE_NAME = ["front", "back"] as const;

/**
 * @generated
 * The zine as printed sheets: each sheet's front face over its back face,
 * outermost sheet first, captioned with the slot labels. The face itself is
 * the same component the booklet export prints, so this is the export, on
 * screen. Per-page footers are hidden in favor of the caption (see
 * _sheet.scss); editing still works on the pages themselves.
 */
export const SheetView = () => {
  const { pages, pageSize, firstPageNumber } = useContext(DocumentContext);
  const faces = impose(pages);
  const sheets = Array.from(
    { length: faces.length / FACES_PER_SHEET },
    (_, sheet) => faces.slice(sheet * FACES_PER_SHEET, (sheet + 1) * FACES_PER_SHEET),
  );

  return (
    <>
      {sheets.map((sheet, sheetIndex) => (
        <section
          key={sheet[0].left.id}
          className="sheet"
          style={pageGeometry(pageSize)}
        >
          {sheet.map(({ left, right }, faceIndex) => (
            <div key={left.id} className="sheet-unit">
              <SheetFace left={left} right={right} />
              <div className="sheet-caption">
                <span>{pageLabel(left.number, firstPageNumber)}</span>
                <span>
                  Sheet {sheetIndex + 1} · {FACE_NAME[faceIndex]}
                </span>
                <span>{pageLabel(right.number, firstPageNumber)}</span>
              </div>
            </div>
          ))}
        </section>
      ))}
    </>
  );
};
