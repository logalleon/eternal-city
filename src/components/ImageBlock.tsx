import { FC, useContext } from "react";
import { Image as ImageType, imageFilterCss } from "../types";
import { imageSizeIn } from "../utils";
import { Mode, UserInterfaceContext } from "../store/UserInterface";

/**
 * @generated
 * The Image leaf — always absolute, so it carries no flow styles. The img is
 * sized by an explicit inline width, derived from the natural size stored at
 * insert rather than read back off the decoded element, so it is correct on the
 * first paint and never renders at the wrong size and then jumps.
 *
 * In editing mode the dimensions show at the image's bottom-left: native pixels
 * — the sharpness check — plus the current print size in inches.
 */
export const ImageBlock: FC<{ component: ImageType }> = ({ component }) => {
  const { mode } = useContext(UserInterfaceContext);
  const { natural, src, alt, scale, filter } = component;
  const size = imageSizeIn(natural, scale);

  return (
    <span className="image">
      {/* Plain img, not MUI Box — this is document content, not chrome. */}
      {/* @generated — The filter rides the img, not the wrapper, so the
          dims badge stays legible. */}
      <img
        src={src}
        alt={alt}
        style={{ width: `${size.w}in`, filter: imageFilterCss(filter) }}
      />
      {mode === Mode.EditingMode && (
        <span className="image__dims">
          {natural.w} × {natural.h} px · {size.w.toFixed(2)} ×{" "}
          {size.h.toFixed(2)} in
        </span>
      )}
    </span>
  );
};
