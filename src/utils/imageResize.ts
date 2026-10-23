import { NaturalSize, PAGE_SPECS, PageSize } from "../types";
import { cssLengthToIn } from "./units";

/** @generated — What a print shop asks for; more pixels than this are waste. */
export const TARGET_PPI = 300;

/**
 * @generated — Photo formats only, re-encoded in kind. PNG and GIF are left
 * byte-for-byte: they carry line art, scans and dithers, and resampling
 * smears a dither into flat gray.
 */
const RESAMPLED_TYPES = new Set(["image/jpeg", "image/webp"]);

const JPEG_QUALITY = 0.92;

/**
 * @generated
 * The most pixels an image can use: enough to *cover* a full spread plus
 * bleed at TARGET_PPI, which is the largest a cross-fold object ever prints.
 * Cover, not contain — full-bleed art overspills the short side and the crop
 * takes it, so the long side sets the requirement.
 */
export const maxUsefulSize = (
  natural: NaturalSize,
  pageSize: PageSize,
): NaturalSize => {
  const { width, height, bleed } = PAGE_SPECS[pageSize];
  const boxW = 2 * cssLengthToIn(width) + 2 * cssLengthToIn(bleed);
  const boxH = cssLengthToIn(height) + 2 * cssLengthToIn(bleed);
  const printW = Math.max(boxW, boxH * (natural.w / natural.h));
  const w = Math.round(printW * TARGET_PPI);
  return { w, h: Math.round((w * natural.h) / natural.w) };
};

const readDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/** @generated — Natural size the way the old insert probe read it: an img. */
const probeSize = (src: string): Promise<NaturalSize> =>
  new Promise((resolve, reject) => {
    const probe = document.createElement("img");
    probe.onload = () =>
      resolve({ w: probe.naturalWidth, h: probe.naturalHeight });
    probe.onerror = () => reject(new Error("Unreadable image"));
    probe.src = src;
  });

/**
 * @generated
 * The image an insert should store: a data URL and its natural size. A photo
 * with more pixels than `maxUsefulSize` is resampled down to it; anything
 * else — or a resample that came out no smaller — keeps the original bytes.
 * `natural` always describes the stored bitmap, so the size badge stays an
 * honest sharpness check.
 *
 * Non-photos are probed through an img rather than createImageBitmap, which
 * cannot decode SVG. EXIF orientation is applied on both paths, so a phone
 * photo's stored pixels are upright and its size matches what is drawn.
 */
export const prepareImage = async (
  file: File,
  pageSize: PageSize,
): Promise<{ src: string; natural: NaturalSize }> => {
  const src = await readDataUrl(file);
  const natural = await probeSize(src);
  const original = { src, natural };
  const cap = maxUsefulSize(natural, pageSize);
  if (!RESAMPLED_TYPES.has(file.type) || natural.w <= cap.w) return original;

  const resized = await createImageBitmap(file, {
    imageOrientation: "from-image",
    resizeWidth: cap.w,
    resizeHeight: cap.h,
    resizeQuality: "high",
  });
  const canvas = new OffscreenCanvas(cap.w, cap.h);
  canvas.getContext("2d")?.drawImage(resized, 0, 0);
  resized.close();
  const blob = await canvas.convertToBlob({
    type: file.type,
    quality: JPEG_QUALITY,
  });
  if (blob.size >= file.size) return original;
  return { src: await readDataUrl(blob), natural: cap };
};
