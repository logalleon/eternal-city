# Eternal City Zine Editor

The product name is Eternal City Zine Editor (wordmark "ECZEditor", documents are `.ecze.json`).
The repo, the `window.candlelight` bridge and the `candlelight_*` storage keys keep the old name
on purpose — renaming the keys would orphan existing saves.

## What this is

A lightweight, web-based zine-making tool featuring text, images, different page sizes, the ability
to show page edge and bleed, and the ability to export in zine layout (long-fold home printing
format for half-page zines with a specific numbering algorithm).

The output is a printable artifact. Every design decision should be measured against "does this
help someone lay out a zine and print it at home?"

**Non-goals.** No RPG content generation (loot tables, trap builders, monster stats — the project
pivoted away from this). No collaboration or multiplayer. No backend, no auth, no accounts.
No rich-text WYSIWYG; blocks are plain text with a small set of semantic types.

## Stack

Vite 5, React 18, TypeScript 5.5 (strict), MUI v6 + Emotion, Sass. No router, no test framework.
Persistence is a manual save — a file on disk under Electron, IndexedDB in a browser tab (see
`browserStore.ts`; localStorage is only the fallback); there is no autosave, so unsaved edits are lost on
reload.

Scripts: `npm run dev`, `npm run build` (`tsc -b && vite build`), `npm run lint`.

## Architecture

Two stores, composed in [src/store/Store.tsx](src/store/Store.tsx):

- **`DocumentState`** ([src/store/Document/](src/store/Document/)) — the artifact. Pages, blocks,
  page size.
- **`UserInterfaceState`** ([src/store/UserInterface/](src/store/UserInterface/)) — the viewer.
  Edit/view mode, guides, single/spread view, zoom.

Each store is the same four-part pattern: a reducer, a state context, a dispatch context, and a
`withXProvider` HOC. Store access is always `useContext(SomeContext)` directly — no wrapper hooks.
Follow the existing pattern when adding a store or an action rather than introducing a new one.
Side effects that are not reducer work — measuring an element, subscribing to the Electron bridge,
a document-level keydown — live in small custom hooks next to the component that owns them (see
[useViewScale](src/components/useViewScale.ts) and `FileMenu/hooks/`).

Render chain: [src/index.tsx](src/index.tsx) → `ThemeProvider` → `Store` → `App` →
`GlobalMenu` + `Document` → `Spread` → `Page` → `Block` → `Editable` → leaf
(`Heading` / `Body` / `ByLine`).

### The page model

A stapled zine is built from folded sheets, so **the page count is always a multiple of 4**
(`PAGES_PER_SHEET`). The minimum zine is one sheet folded once. Pages are added and removed a sheet
at a time via `ADD_PAGES` / `REMOVE_PAGES`; there is deliberately no way to add or delete a single
page, which is what keeps the covers pinned to slots 1–2.

Laid flat, the outermost sheet reads **back cover on the left, front cover on the right**. So the
`pages` array is `[Back Cover, Front Cover, 1, 2, 3, 4, …]` and slots pair off `(1,2) (3,4) (5,6)`
with the lower slot on the left. Interior numbering restarts at 1, so odd interiors face left —
`L1 R2 L3 R4`. This matches the artifact: opening the front cover reveals interior 1 facing
interior 2.

`page.number` is the 1-based slot ordinal; the display label is derived from it by `pageLabel`
([src/types/spread.ts](src/types/spread.ts)). Reading order and sheet order diverge, and that is
fine — imposition (roadmap 6) maps slots to sheet faces at export time.

### The spread is the rendering unit

[Spread.tsx](src/components/Spread.tsx) renders a facing pair and is used in **both** views —
single view is the same element with a column flex direction. That is deliberate: it guarantees
cross-fold images and text always have a positioning context. Three invariants hold, documented at
length in [src/style/_spread.scss](src/style/_spread.scss):

1. `.spread` is exactly `--spread-width` in side-by-side view. Pages butt at the gutter with one
   shared hairline — `.page--left` zeroes its border *width*, and because `.page` is border-box the
   outer box stays exactly `--page-width`.
2. Nothing between `.spread` and `.page` clips, so bleed art can extend past trim.
3. A reserved z-index scale, with layers 1 and 3 held open for cross-fold art.

Geometry custom properties (`--page-*`, `--spread-width`) are published once per spread, not per
page. Bleed guides follow ownership: a solo page draws its own (`PageGuides`), a facing pair draws
one rule around the whole spread plus a fold line (`SpreadGuides`), because the pair is continuous
paper and a trim edge down the middle would be a lie.

The third view, **sheet view**, puts the export on screen: `SheetView` lays out `impose()`'s faces
as each sheet's front over its back, captioned, and each face is `SheetFace` — the same component
the booklet print layout renders, so the proof and the output cannot drift. Its halves clip to the
page box, the one sanctioned exception to invariant 2, because on a sheet the paper is the trim.
Two proofing aids ride on any view ([src/style/_proof.scss](src/style/_proof.scss)): photocopy is a
class on the canvas that grays, crunches, grains and skews the frames; show-through (`ShowThrough`)
renders the overleaf — `overleaf()` in [imposition.ts](src/utils/imposition.ts), the other side of
the same leaf — mirrored and multiplied under the page, under its own UI provider so it cannot
recurse.

### Reflow is derived, never persisted

Flow blocks reflow across interior pages ([src/components/reflow/](src/components/reflow/)).
The document is never rewritten: each block keeps its authored page (its *owner*), and a hidden
measurer (`ReflowMeasurer`) derives which page actually *displays* it. Because the page is a
multicol box with `column-fill: auto`, overflow lands in columns past the content edge — the
measurer renders each page's candidates into an off-screen page-shaped box and reads where the
browser put them, so pagination is exact whatever the fonts, columns, or `break-inside` rules.

Rules the layout obeys: blocks only move *forward* from their owner (page composition is
authored, never balanced backward); whole blocks move, they never split mid-paragraph; covers
(slots 1–2) never give or take overflow; overflow past the last page stays visible there and
surfaces an "add a sheet" offer (`OverflowNotice`) — never an automatic `ADD_PAGES`. Recomputing
from scratch on every change is what makes it reversible: shrink the text and blocks come home.

`ReflowProvider` wraps both the live `Document` and `PrintDocument`, so screen and export agree.
`Page` resolves the layout's ids through a live index, dispatches target the owner page, and the
one gesture that cares where a block is *shown* — make-absolute — carries a `targetPageId` so the
object pins to the page the author is looking at.

### Key rule: document state vs UI state

Anything that affects the printed artifact belongs in `DocumentState`. Anything that only affects
what the author sees on screen belongs in `UserInterfaceState`.

- Page size → document. It changes the physical output.
- Bleed and page-edge guides → UI. They are authoring aids that never print.
- Single vs. spread vs. sheet view, and zoom → UI. All only change how the author sees the pages.
- Photocopy and show-through proofs → UI. Authoring aids like the guides; the print twin forces
  them off.
- The cover-first slot order and the multiple-of-4 page count → document. They are properties of
  the artifact.
- Columns → document. They change where the flow breaks, and so what prints.
- Page numbers (show + first interior number) and per-page paper color → document.

## Conventions

- **Blocks are a discriminated union** on `componentType` ([src/types/document.ts](src/types/document.ts)).
  [Block.tsx](src/components/Block.tsx) switches on the discriminant to pick a leaf renderer.
- **`Record<Enum, value>` lookup tables** for anything keyed off an enum, rather than conditionals
  in JSX. See the `VARIANT` / `COLOR` maps in [Heading.tsx](src/components/Heading.tsx) and
  `PAGE_SPECS` in [src/types/pageSize.ts](src/types/pageSize.ts).
- **A new global setting** is three things: an enum, a `SET_*` action on the right reducer, and a
  leaf control in [src/components/menus/GlobalMenu/components/](src/components/menus/GlobalMenu/components/).
  Two or three options → `ToggleButtonGroup` (see `ColumnsMenu`). Four or more → `Button` + `Menu`
  popover (see `PageSizeMenu`, or `AddMenu` for the original idiom).
- **Physical units for anything printable.** Page geometry is expressed in `in` / `mm`, never `px`.
  The browser converts at 96dpi for screen, and the same values stay correct when a print
  stylesheet and `@page` rules land.
- **Prefer small files.** Split a component past ~200 lines into a folder: `Name/index.tsx` for
  the component, `Name/components/` for leaf JSX, `Name/hooks/` for effects, and a plain `.ts`
  for helpers. PascalCase throughout. `FileMenu/` is the model.
- Chrome is MUI + [src/theme.ts](src/theme.ts); `_buttons.scss` and `_menus.scss` are intentionally
  empty. What MUI does not draw — the wordmark, the ruled toolbar cells, the pinked edge, desk
  presets, page captions — lives in [src/style/_chrome.scss](src/style/_chrome.scss). Colors are
  duplicated by hand between `theme.ts` and [src/style/_tokens.scss](src/style/_tokens.scss), and
  the label and display faces between `theme.ts` and `_chrome.scss` — keep them in sync.
- Chrome hover is a lift (a 2px hard offset shadow, like the wordmark); press and selected invert,
  ink for paper. Both are set once in `theme.ts`. Menu rows invert on hover, except rows that hold a
  field or toggle group, since an inverted row would swallow the control's ink.
- **Chrome colors are per machine, not per document.** `editor` on `UserInterfaceState` holds an
  optional ink and paper for the app bar, menus, and the desk behind the pages. `ChromeTheme`
  builds the MUI theme from them and publishes `--chrome-ink` / `--chrome-paper` on `:root`;
  `editorStorage.ts` persists them under `candlelight_editor`. The pages keep `--ink` / `--paper`
  and the `INK` / `PAPER` block defaults untouched, and the print stylesheet resets the body.

## Roadmap

Ordered. Each item is a pass.

1. **Page size** — done. Document-level `PageSize`, physical units, `PageSizeMenu`.
2. **Images** — an `Image` block type. Full-bleed and column-width variants; a full-width image is
   a single-column block with no title. Cross-fold images span a spread: the block is owned by the
   left page of the pair and carries a `span` discriminator, so `Spread` can pull it out of the page
   flow and render it into the reserved cross-fold layer. No new collection, no page-to-page
   references. Such a block only renders in side-by-side view.
3. **Page edge and bleed guides** — done. `showBleed` on `UserInterfaceState`, `PageGuides`
   overlay, `BleedMenu` toggle. The page's hairline border is the trim edge; the guides add a
   bleed rule outside trim and a safe-area rule at the content margin. Available in both modes.
   The overlay is screen-only and must be suppressed by the print stylesheet (step 5).
4. **Side-by-side view** — done. `PageView` / `Zoom` on `UserInterfaceState`, `Spread` as the
   rendering unit, `SpreadGuides`, cover-first slot order, sheet-at-a-time page count. See
   "The page model" and "The spread is the rendering unit" above.
5. **Save / load** — localStorage half done. `SaveMenu` writes `DocumentState` under
   `candlelight_project` as `{ version, document }`; the reducer's lazy initializer
   ([documentStorage.ts](src/store/Document/documentStorage.ts)) reads it back on first render.
   A save that fails validation or carries an unknown `version` is ignored, not migrated, and
   `index` / `number` / `editing` are recomputed on load rather than trusted. Still to do: JSON
   import/export, and a dirty flag so the author knows there is something unsaved.
6. **Print stylesheet** — `@page { size: … ; margin: 0 }`, suppress the AppBar, spread margins, page
   borders, footers, `.page-guides` / `.spread-guides`, and all hover affordances; reset
   `--view-scale: 1`; `break-after: page` per page.
7. **Zine imposition export** — see below.

Also wanted, unscheduled: single-column layout (`Columns.One` — three columns on A5 is unreadable,
and a two-column cover is odd), drag-and-drop block reordering, page reordering (with no per-page
delete, content on the wrong slot currently has no fix but re-typing), and a gutter/bind allowance on
the safe-area guide.

### Zine imposition

The target format is the half-fold home-printed zine: sheets printed double-sided, folded once,
and nested. Pages are laid out two-up in landscape on each side of a sheet.

For a booklet of `total` pages, page *n* is always paired on a sheet face with page
*(total + 1 − n)*. Walking outward from the outermost sheet:

| Sheet | Front (left, right) | Back (left, right) |
| --- | --- | --- |
| 1 | `total`, `1` | `2`, `total − 1` |
| 2 | `total − 2`, `3` | `4`, `total − 3` |

`total` is always a multiple of 4 by construction (see "The page model"), so imposition never needs
to pad. Note that the spread view's interior pairs are *reading* pairs, not sheet pairs — imposition
is where the two orders are reconciled.

## History

The repo began as an RPG adventure authoring tool ("candlelight"). Commits before the zine pivot
contain module stubs for trap/loot/magic-item generation and a `scratch.txt` of campaign data-model
notes. Those are deleted — do not resurrect them.
