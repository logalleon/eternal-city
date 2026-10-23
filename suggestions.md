# Suggestions

Findings worth revisiting. Each section is self-contained.

## Hand-drawn icons (2026-10-19)

**Recommendation:** skip the $20. No paid set under budget covers editor chrome
(alignments, columns, crop, spread view). The two best sets are free. Start from
Khushmeen Doodle Icons and draw the ~12 editor glyphs it lacks in a matching
tapered-ink style.

### Count

| Scope | Icons |
| --- | --- |
| In use now (distinct `@mui/icons-material` imports) | 42, plus 1 implicit Chip delete × |
| Foreseeable from roadmap | 12–15 |
| Full custom set | 55–60 |

**A. Generic — any set has these (18)**
Add, Remove, Check, ChevronRight, Edit, DeleteOutline, Save, SaveAs, FolderOpen,
NoteAdd, Lock, LockOpen, Star, StarBorder, Visibility, Fullscreen, FitScreen,
Chip delete × (implicit, override via `deleteIcon` prop in `ObjectViewer`).

**B. Editor chrome — missing from every hand-drawn set (24)**
FormatAlignLeft / Center / Right / Justify, AlignHorizontalCenter,
AlignVerticalCenter, TextFields, FormatColorFill, FormatListNumbered,
HorizontalRule, GridOn, Layers, Style, PhotoFilter, OpenWith, LinkOff,
CompareArrows, EditNote, Crop, CropFree (bleed), CropPortrait (1 col),
VerticalSplit (2 col), ViewColumn (3 col), Article (single), MenuBook (spread).

**C. Roadmap additions (~12–15)**
- Export / print / PDF booklet / PDF single pages (2–3)
- JSON import, JSON export (2)
- Unsaved-changes dot or badge (1)
- Drag handle for block reordering (1)
- Page move up / down (2)
- Add Text / Title / Image / Table / Divider rows, currently text-only (5, optional)
- Warning triangle — `ImageBlock` uses a Unicode ⚠ today (1)
- Overflow notice "add a sheet" (1, optional)

### Time cost by route

| Route | Draw | Time | Notes |
| --- | --- | --- | --- |
| Draw everything | 42 (57 w/ roadmap) | 8–12 h (≈15 h) | 10–15 min/icon: sketch on grid, scan, trace, clean nodes, square 24-unit viewBox. Risk is consistency — align/column glyphs go muddy at 20px under a loose hand. |
| Khushmeen + draw gaps | ~12 | 3–5 h draw + 1–2 h wire | Matching an existing hand is easier than inventing one. Non-square viewBoxes in the npm port need normalizing. |
| sketchyicons | 0 | 1–2 h wire | Reads as "Lucide, but wobbly." Vendored SVGs, so signature glyphs can be hand-replaced later. |
| Streamline Freehand + draw gaps | ~12 | 3–5 h + 1–2 h | Looser marker style. CC BY — needs a credit line. |

### Candidates (verified live, price and license read from the page)

1. **Khushmeen Doodle Icons** — https://khushmeen.com/icons.html ·
   https://khushmeen.gumroad.com/l/doodleicons · React port `doodle-icons` on npm (MIT, 2022).
   Free / PWYW. **CC0**, no attribution. SVG + PNG + Figma. 400+ icons, ~30/42
   coverage. Genuine pen/ink, tapered strokes, warm. Filled paths → recolor with
   `fill: currentColor`.
   Gaps to draw: justify, vertical-centre, horizontal-centre, columns 1/2/3,
   book/spread, "Tt", horizontal rule, save-as, unlock, plain "+".
2. **sketchyicons** — https://github.com/Fantomiald/sketchyicons ·
   npm `@sketchyicons/static`, `@sketchyicons/react` (v0.5.0, 2026-07).
   Free, **MIT** (geometry from Lucide, ISC — keep the notice). 1,756 SVG,
   `stroke="currentColor"`, 24×24, `strokeWidth` prop. 42/42 by name. Procedural
   wobble seeded by icon name; consistent weight; no roughness knob. Very young repo.
3. **Streamline Freehand** — https://github.com/webalys-hq/streamline-vectors
   (folder `freehand`) · Iconify prefix `streamline-freehand`. Free, **CC BY 4.0**
   (credit + link to streamlinehq.com; an About dialog line is enough). 1,000 SVG,
   24-grid, currentColor. ~29/42. Loose marker, variable width; muddy at 20px.
   Gaps: all four text-aligns, v/h centre, columns 1/2, chevron, paint bucket,
   h-rule, save-as.
4. **SketchIcon** — https://github.com/MayankBansal12/sketchicon · npm `@sketchicon/core`.
   Free, MIT. Runtime renderer over Lucide + Hugeicons (7,042), no static SVGs.
   Beta. Same idea as sketchyicons with a runtime dep — skip unless #2 dies.
5. **Handdrawn UI Icon set — Rutmer Zijlstra** — https://rutmerdesign.gumroad.com/l/HanddrawnIcons.
   $2. **License not stated.** 60 SVG line + solid. Generic UI; no list published.
6. **Hand-drawn icon set — Polychrome** — https://polychrome.gumroad.com/l/hand-drawn-icons.
   $15. **License not stated.** 128 icons SVG/PNG/Figma/Sketch. No list. Least information for the most money.
7. **Vector GUI Icon Pack — Penzilla** — https://penzilla.itch.io/handdrawn-vector-icon-pack ($3) ·
   https://penzilla.gumroad.com/l/UiIconsPack ($0+). Commercial OK with "Penzilla"
   credit. `.ai` + PNG, no SVG. Pastel, mixed raster texture — won't recolor cleanly. Game UI.
8. **85 Creators Marker-Style Icon Pack — tejartsy** — https://tejartsy.gumroad.com/l/markerstyleicons.
   $9. Commercial OK. Planner/social icons. Low coverage.
9. **Hand Drawn Interface Icons — Arief Moch** — https://svgowl.com/packs/hand-drawn-interface-icons.
   Free, CC BY. 48 outline SVG. ~13/42.
10. **Hand Drawn Icons (150) — Linseed Studio** — https://tosvg.com/collections/hand-drawn-icons-a-vector-collection.
    Free, CC variant unstated. Low.

### Ruled out

- **Pepicons Pencil** — clean geometric, not hand-drawn; README contradicts its CC BY claim.
- **itch.io packs** (Denizin, Toony UI, Hazmat, Scribble UI, Kid-Drawn, Iuliana $39) —
  all raster, all RPG inventory. The hand-drawn+icons tag is mostly Penzilla RPG packs.
- **OpenGameArt** — RPG inventory PNGs only. **Kenney** — no hand-drawn icon pack exists.
- **Humble Bundle** — no current icon bundle; past ones were RPG.
- **Creative Market** — standard license **excludes web apps and games**; extended tier
  pushes every doodle set past $20. Jolly Icons Ultimate $39. Wackycons removed.
- **Roundicons Doodle** $56. **Icons8 Hand Drawn** — SVG needs a paid plan (~$13/mo, unverified).
- **Iconfinder** now redirects to Freepik. **Noun Project** — no coherent set.
- **react-rough-fiber** (MIT) — runtime rough.js over any icon set. A mechanism, not a
  set; not recommended (runtime dep for a static asset).

### Integration (same for any route)

- Wrap each SVG with MUI `createSvgIcon` so size and color inherit from the theme.
- Swap the 22 files importing from `@mui/icons-material` (`grep -rl icons-material src`).
- Normalize to a square viewBox; test at 20px and 24px, the two sizes the chrome uses.
- Override MUI's implicit Chip delete icon in `ObjectViewer` via `deleteIcon`.
- Icons are maybe a third of a hand-made feel; a hand-lettered label font and rough
  borders on menus/paper would carry the rest.

## Finish line and UI identity (2026-10-22)

State of the repo at time of writing: undo/redo, versioned file save with dirty
check and close guard, print stylesheet, and booklet imposition are all built.
CLAUDE.md and AGENTS.md still list several of these as pending and need updating.

### Finish line (ordered by author impact; S/M/L = effort)

1. **Flow-block reordering (M).** Move up/down and move-to-page in the context
   menu. One reducer action; `ObjectViewer` already drag-reorders absolutes.
2. **Page content swapping (M).** A swap-slots action — keeps covers pinned and
   sheet math intact without per-page delete.
3. **Update CLAUDE.md / AGENTS.md (S).** Roadmap items 5–7 are done.
4. **Crash recovery (S).** Timed snapshot under a separate localStorage key,
   offered back on launch. Does not change the manual-save model.
5. **First-run hint (S).** A pencilled note on the empty cover: "right-click to
   add a title."
6. **Shortcuts (S).** Mode toggle, spread toggle, zoom. Only edit, undo, and
   file commands have keys today.
7. **Gutter allowance on the safe-area guide (S).**

### UI identity — leaning on the physical artifact

Top three, chosen 2026-10-22 to implement: Sheet view, Photocopy preview, Show-through.

- **Sheet view (M).** Third `PageView` beside Single and Spread: each physical
  sheet, front and back, as it leaves the printer. `impose()` and the off-screen
  `PrintDocument` already exist.
- **Photocopy preview (S).** Screen-only toggle: grayscale, high contrast, toner
  grain, slight skew. CSS/SVG filters, UI state. "What will this look like off
  the copier."
- **Show-through (M).** Faintly render the page printed on the back of the same
  sheet face, mirrored, beneath the current page. Align front/back, spot heavy
  ink on thin paper. Partner lookup comes from the imposition math.
- **Paste-up drag ghost (S, after reordering).** Torn paper strip with a tape
  corner as the drag preview.
- **Non-printing sticky notes (M).** A block type that travels with the document
  but never prints. Marker font, yellow square.
- **Physical rulers (M).** Inch and millimetre rules along the page edges.
- **Rough chrome (S each).** Hand-drawn icons (above), hand-lettered face for
  menu labels only, wobbly borders via SVG border-image, pressed toggles that
  read as a rubber-stamp impression.
- **Copy-shop slip (S).** On booklet export, emit a one-page instruction sheet:
  paper size, duplex short-edge, sheet count, fold. Hint text already exists in
  `ExportMenu`.
