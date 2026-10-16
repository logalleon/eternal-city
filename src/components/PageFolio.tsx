import { FC, useContext } from "react";
import { fontStack, folio } from "../types";
import { DocumentContext } from "../store/Document";

/**
 * @generated
 * The printed page number. Artwork, not chrome — unlike the footer label it
 * prints. Sits in the bottom margin band, outside the multicol box, so it
 * never takes room from the flow. Set in the document's default face.
 */
export const PageFolio: FC<{ number: number }> = ({ number }) => {
  const { showPageNumbers, firstPageNumber, newBlockFont } =
    useContext(DocumentContext);
  const value = folio(number, firstPageNumber);
  if (!showPageNumbers || value === null) return null;
  return (
    <div className="page-folio" style={{ fontFamily: fontStack(newBlockFont) }}>
      {value}
    </div>
  );
};
