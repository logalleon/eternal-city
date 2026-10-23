import { useEffect, useState } from "react";
import { Image, NaturalSize } from "../types";
import { TARGET_PPI, imagePpi } from "../utils";

/** @generated — Keeps an upscale of a big, stretched image from ballooning. */
const MAX_CRISP_EDGE = 6000;

/**
 * @generated — Whole-number factor that lifts the image to TARGET_PPI.
 * Whole numbers so every source pixel becomes an identical square block.
 */
const crispFactor = (natural: NaturalSize, scale?: number): number => {
  const ppi = imagePpi(scale);
  if (ppi >= TARGET_PPI) return 1;
  const ceiling = Math.floor(MAX_CRISP_EDGE / Math.max(natural.w, natural.h));
  return Math.max(1, Math.min(Math.ceil(TARGET_PPI / ppi), ceiling));
};

/** Shared by the live page, the print twin, and cross-fold halves. */
const cache = new Map<string, Promise<string>>();

const upscale = (src: string, factor: number): Promise<string> => {
  const key = `${factor}:${src}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const job = new Promise<string>((resolve, reject) => {
    const img = document.createElement("img");
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth * factor;
      canvas.height = img.naturalHeight * factor;
      const context = canvas.getContext("2d");
      if (!context) return reject(new Error("No canvas"));
      context.imageSmoothingEnabled = false;
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("Unreadable image"));
    img.src = src;
  });
  cache.set(key, job);
  return job;
};

/**
 * @generated
 * The src a pixel-crisp image should draw with. CSS `image-rendering:
 * pixelated` holds on screen, but a PDF carries only the bitmap, and a print
 * shop's RIP may smooth a 32px dither into gray. So a crisp image below
 * TARGET_PPI is upscaled nearest-neighbour into real blocks, which survive
 * any resampler. Falls back to the original until the upscale is ready.
 */
export const useCrispSrc = ({ src, natural, scale, pixelated }: Image) => {
  const factor = pixelated ? crispFactor(natural, scale) : 1;
  const [crisp, setCrisp] = useState<{
    from: string;
    factor: number;
    src: string;
  } | null>(null);

  useEffect(() => {
    if (factor === 1) return;
    let current = true;
    upscale(src, factor)
      .then((upscaled) => {
        if (current) setCrisp({ from: src, factor, src: upscaled });
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [src, factor]);

  return factor > 1 && crisp?.from === src && crisp.factor === factor
    ? crisp.src
    : src;
};
