import { useCallback, useState } from "react";

/**
 * @generated — One entry per installed cut, not per family: the API reports
 * "Helvetica Regular", "Helvetica Bold", … as separate records.
 */
interface LocalFontData {
  family: string;
  fullName: string;
  style: string;
  postscriptName: string;
}

// TypeScript's lib.dom doesn't know the Local Font Access API yet, so declare
// just the surface used here. Optional: Firefox and Safari don't implement it,
// and the menus degrade to the bundled faces without it.
declare global {
  interface Window {
    queryLocalFonts?: () => Promise<LocalFontData[]>;
  }
}

export type SystemFontsStatus =
  | "unsupported"
  | "idle"
  | "loading"
  | "ready"
  | "error";

// Enumerating installed fonts costs a permission prompt and a full font scan,
// so the result is cached at module level: both font menus share one fetch
// instead of prompting twice.
let cachedFamilies: string[] | null = null;

/**
 * @generated — The machine's installed font families, for the font pickers.
 * Reading the environment is not reducer work — the precedent is useViewScale.
 *
 * `load` must be called from a click handler: the API requires user
 * activation, and a MenuItem click is exactly that.
 */
export const useSystemFonts = () => {
  const [families, setFamilies] = useState<string[] | null>(cachedFamilies);
  const [status, setStatus] = useState<SystemFontsStatus>(() =>
    cachedFamilies
      ? "ready"
      : window.queryLocalFonts
        ? "idle"
        : "unsupported",
  );

  const load = useCallback(async () => {
    if (cachedFamilies || !window.queryLocalFonts) return;
    setStatus("loading");
    try {
      const fonts = await window.queryLocalFonts();
      cachedFamilies = [...new Set(fonts.map((font) => font.family))].sort(
        (a, b) => a.localeCompare(b),
      );
      setFamilies(cachedFamilies);
      setStatus("ready");
    } catch {
      // A dismissed permission prompt lands here; "error" offers a retry.
      setStatus("error");
    }
  }, []);

  return { families, status, load };
};
