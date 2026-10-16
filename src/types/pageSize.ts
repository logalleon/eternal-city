export enum PageSize {
  Letter = "Letter",
  HalfLetter = "HalfLetter",
  A4 = "A4",
  A5 = "A5",
}

export type PageSpec = {
  label: string;
  /** CSS length in physical units — never px, so print output stays correct. */
  width: string;
  height: string;
  /** Content inset from the trim edge. Doubles as the safe-area guide. */
  margin: string;
  /** How far background art must extend past the trim edge to survive cutting. */
  bleed: string;
  /** @generated — The stock a booklet sheet face prints on: two trims wide. */
  sheet: string;
};

export const PAGE_SPECS: Record<PageSize, PageSpec> = {
  [PageSize.Letter]: {
    label: "Letter",
    width: "8.5in",
    height: "11in",
    margin: "0.5in",
    bleed: "0.125in",
    sheet: "Tabloid (11 × 17 in)",
  },
  [PageSize.HalfLetter]: {
    label: "Half-Letter",
    width: "5.5in",
    height: "8.5in",
    margin: "0.375in",
    bleed: "0.125in",
    sheet: "Letter",
  },
  [PageSize.A4]: {
    label: "A4",
    width: "210mm",
    height: "297mm",
    margin: "12mm",
    bleed: "3mm",
    sheet: "A3",
  },
  [PageSize.A5]: {
    label: "A5",
    width: "148mm",
    height: "210mm",
    margin: "10mm",
    bleed: "3mm",
    sheet: "A4",
  },
};

export const PAGE_SIZES = Object.values(PageSize);
