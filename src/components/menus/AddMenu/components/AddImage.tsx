import { FC, useContext, useRef } from "react";
import MenuItem from "@mui/material/MenuItem";
import { v4 } from "uuid";
import { ComponentType, PAGE_SPECS } from "../../../../types";
import { cssLengthToIn, imageSizeIn } from "../../../../utils";
import {
  DocumentActionTypes,
  DocumentContext,
  DocumentDispatchContext,
  DocumentState,
} from "../../../../store/Document";

/**
 * @generated
 * Adds an Image — always absolute, never in flow: page size varies and the
 * image's natural size is unknowable before insert, so there is no flow slot
 * to offer. The file is read into a data URL (no backend, no persistence) and
 * probed for its natural size; it lands centered at native resolution,
 * shrunk to fit the safe area only if it would overflow the page. Images are
 * never swapped or re-uploaded — delete and re-add. The page's last
 * component is the insert anchor so the new object arrives topmost in z.
 */
export const AddImage: FC<{ pageId: string; onAdded: () => void }> = ({
  pageId,
  onAdded,
}) => {
  const dispatch = useContext(DocumentDispatchContext);
  const { pages, pageSize } = useContext<DocumentState>(DocumentContext);
  const inputRef = useRef<HTMLInputElement>(null);

  const onChange = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      // Detached probe: position and shrink-to-fit scale depend on the
      // natural size, which is only known after decode.
      const probe = document.createElement("img");
      probe.onload = () => {
        const spec = PAGE_SPECS[pageSize];
        const pageW = cssLengthToIn(spec.width);
        const pageH = cssLengthToIn(spec.height);
        const natural = { w: probe.naturalWidth, h: probe.naturalHeight };
        const { w: natW, h: natH } = imageSizeIn(natural);
        // Safe area — the margin doubles as the safe-area guide.
        const scale = Math.min(
          1,
          (pageW - 2 * cssLengthToIn(spec.margin)) / natW,
          (pageH - 2 * cssLengthToIn(spec.margin)) / natH,
        );
        const page = pages.find((p) => p.id === pageId);
        const last = page?.components[page.components.length - 1];
        dispatch({
          type: DocumentActionTypes.ADD_COMPONENT,
          payload: {
            pageId,
            afterComponentId: last?.id,
            component: {
              id: v4(),
              index: 0,
              editing: false,
              componentType: ComponentType.Image,
              src: String(reader.result),
              alt: file.name,
              natural,
              position: {
                x: (pageW - natW * scale) / 2,
                y: (pageH - natH * scale) / 2,
              },
              scale,
            },
          },
        });
        onAdded();
      };
      probe.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <MenuItem onClick={() => inputRef.current?.click()}>Add Image</MenuItem>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          onChange(e.target.files?.[0]);
          e.target.value = ""; // let the same file be re-picked later
        }}
      />
    </>
  );
};