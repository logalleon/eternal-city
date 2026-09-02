# Plan: images are absolute by default

Status: implemented. Deviations from plan: none material — `Page.tsx`'s
flow filter gained a `component is FlowComponent` type predicate so the
 narrowed type flows through to `Block`/`Editable`.

## Context

Candlelight (Vite + React + TS strict, MUI v6, Sass) currently has an `Image`
block type (ComponentType.Image) that inserts into the page flow with a
`variant: ImageVariant.Column | FullBleed`. That was wrong: page size varies and
an image's natural size is unknown before insert, so "in flow" is meaningless
for images. New model: **images are always absolute, inserted at native
resolution, scalable but never variant-swappable or re-uploaded.**

Existing machinery this builds on:
- `BaseComponent.position?: {x,y}` in inches; presence = absolute. Pages render
  absolute blocks via `AbsoluteBlock` into the `.page-absolute` layer (z 2),
  selected via `selectedComponentId` in the UI store + `ObjectViewer` chips.
- `AbsoluteBlock` moves by pointer capture, clamped to page, commits once.
- `renderLeaf` shared by flow (`Block`) and absolute rendering.
- `utils/units.ts`: `pxToInches` (undoes `--view-scale`), `cssLengthToIn`,
  `PAGE_SPECS` from `types/pageSize.ts`.

## Changes

### Model — src/types/document.ts
- Delete `ImageVariant` and the `variant` field.
- `Image` re-declares `position: AbsolutePosition` as REQUIRED (images are
  absolute by construction) and adds `scale?: number` (default 1 = native
  resolution, px→in at 96dpi). Scalar, not width/height — ratio can't drift.
- Add `export type FlowComponent = Exclude<PageComponent, Image>`; `Editable`
  takes `FlowComponent`, `renderLeaf`/`AbsoluteBlock` keep the full union.

### Insert — src/components/menus/AddMenu/components/AddImage.tsx
After `readAsDataURL`, load the data URL in a detached `img` for natural dims,
then dispatch `ADD_COMPONENT` with:
- natural inches = px / 96
- `scale = min(1, availW/natW, availH/natH)` — native unless bigger than the
  page safe area (shrink-to-fit avoids "inserted and invisible")
- `position` centered on the page; page size via `cssLengthToIn(PAGE_SPECS…)`
  from `DocumentContext`
- inserted as the page's LAST component (topmost z) via `afterComponentId` of
  the current last component. No reducer change.

"Can't be swapped": remove the CropFree variant toggle; no replace/re-upload
affordance on an existing image — delete and re-add.

### Editable — src/components/Editable.tsx
Revert all image branches (`isImage`, `toggleVariant`, `CropFree`, draft guard).
Page's position-presence filter means images never render in flow, so Editable
never sees one; prop types as `FlowComponent`.

### Leaf — src/components/ImageBlock.tsx
- No variant classes. Explicit `width: ${(natW/96)·scale}in` once `onLoad`
  reports natural size; height auto. Explicit width (not `transform: scale()`)
  keeps layout box / drag hit area / maxWidth clamp honest.
- Dims badge (bottom-left, editing mode only): native px + CURRENT print size,
  e.g. `1920 × 1080 px · 12.00 × 6.75 in`.

### Resize — src/components/AbsoluteBlock.tsx
- When selected && image: corner handle bottom-right (`nwse-resize`), pointer
  capture, live `dragScale`, single `UPDATE_COMPONENT { scale }` commit.
- Ratio-based math, no stored natural size: at pointerdown record `w₀` =
  `pxToInches(rect.width)` and `s₀ = scale`; during move `scale′ = s₀·(w′/w₀)`.
- Clamp scale 0.05–4 and `w′ ≤ pageWidth − position.x`. `stopPropagation` on
  the handle so it never starts a move-drag.

### Styles — src/style/_page.scss
- `.image`: drop column/full-bleed rules + flow margin-bottom; block,
  relative, sized by inline width.
- Add `.absolute-block__handle` (hairline border, paper fill) — screen-only,
  must be suppressed by the future print stylesheet (roadmap 6).

## Decisions
1. Upscaling allowed within the 4× clamp (cap at 1 if "strictly down" preferred).
2. Insertion lands centered, topmost z.
3. Badge shows scaled inches; native px kept for sharpness checks.

## Validation
`npm run build` + `npm run lint` (expect only the two pre-existing provider
`any` errors). All new comments flagged `@generated`; keep files < 400 lines.
