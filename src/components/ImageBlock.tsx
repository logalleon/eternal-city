import { FC, useContext } from "react";
import { Image as ImageType, imageFilterCss } from "../types";
import { TARGET_PPI, imagePpi, imageSizeIn } from "../utils";
import { Mode, UserInterfaceContext } from "../store/UserInterface";
import { useCrispSrc } from "./useCrispSrc";

/**
 * @generated — The badge's resolution note. Pixel-crisp art is low-res on
 * purpose, so it is never flagged.
 */
const ppiLabel = ({ scale, pixelated }: ImageType): string => {
  const ppi = Math.round(imagePpi(scale));
  const low = ppi < TARGET_PPI && !pixelated;
  return `${low ? "⚠ " : ""}${ppi} ppi`;
};

/**
 * @generated
 * The Image leaf — always absolute, so it carries no flow styles. The img is
 * sized by an explicit inline width, derived from the natural size stored at
 * insert rather than read back off the decoded element, so it is correct on the
 * first paint and never renders at the wrong size and then jumps.
 *
 * In editing mode the dimensions show at the image's bottom-left: native pixels
 * and the current print size in inches, plus the effective ppi — the
 * sharpness check — flagged below what a print shop expects.
 */
export const ImageBlock: FC<{ component: ImageType }> = ({ component }) => {
  const { mode } = useContext(UserInterfaceContext);
  const { natural, alt, scale, filter, pixelated } = component;
  const src = useCrispSrc(component);
  const size = imageSizeIn(natural, scale);

  return (
    <span className="image">
      {/* Plain img, not MUI Box — this is document content, not chrome.
          @generated — The filter rides the img, not the wrapper, so the
          dims badge stays legible. */}
      <img
        src={src}
        alt={alt}
        style={{
          width: `${size.w}in`,
          filter: imageFilterCss(filter),
          imageRendering: pixelated ? "pixelated" : undefined,
        }}
      />
      {mode === Mode.EditingMode && (
        <span
          className="image__dims"
          title={`Print shops expect ${TARGET_PPI} ppi or more`}
        >
          {natural.w} × {natural.h} px · {size.w.toFixed(2)} ×{" "}
          {size.h.toFixed(2)} in · {ppiLabel(component)}
        </span>
      )}
    </span>
  );
};
