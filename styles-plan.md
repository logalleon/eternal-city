# Plan: Per-project text styles

> Handoff document. Semantics confirmed by the project owner: styles are live
> links, and directly editing a styled block's typography **redefines the style**,
> restyling every block that uses it.

## Summary

A **style** is a named bundle of `font`, `fontSize`, and `color` saved per-project
in `DocumentState`. Right-clicking a text block lets the author create a style
from the block's current typography or link the block to an existing style. The
link is live: editing a style restyles every block using it, and directly
changing font/size/color on a styled block redefines the style. Styles are never
deleted — only detached from blocks.

## Key design decisions

1. **Document state, not UI.** Styles affect the printed artifact and must travel
   with the save, so they live on `DocumentState` (same reasoning as
   `favoriteFonts`), not `UserInterfaceState`.
2. **Live reference, resolved at render.** A styled block carries `styleId`; the
   leaves' typography overrides are resolved from the styles map at render time
   rather than fanned out onto blocks by the reducer. Single source of truth; no
   propagation pass to get wrong.
3. **Redefine-on-direct-edit is explicit in the menu layer.** `BlockContextMenu`'s
   typography controls dispatch `UPDATE_STYLE` when the block is styled and
   `UPDATE_COMPONENT` when it isn't. No magic in the reducer.
4. **Absent style fields mean the leaf default.** A style created from a block
   with no `fontSize` override stores no `fontSize`, so "the variant's size"
   semantics are preserved — the same convention as `TextComponent` today.
5. **Detach is non-destructive.** Applying a style stamps its resolved values
   onto the block as well (kept inert while styled); clearing the link leaves
   those values in place so nothing jumps.
6. **Names are arbitrary and non-unique.** Styles are keyed by uuid `id`; the
   text-box only trims and requires non-empty.

## Data model

### New file: `src/types/style.ts`

```ts
import { BlockColor, BlockFont } from "../types";

/** uuid, like a component id — names are data, not keys. */
export type StyleId = string;

export interface TextStyle {
  id: StyleId;
  name: string;
  /** Absent = the leaf variant's default face/size/ink, as on TextComponent. */
  font?: BlockFont;
  fontSize?: number; // clamped by clampFontSize on its way in
  color?: BlockColor; // #rrggbb, validated by isBlockColor
}
```

Export from `src/types/index.ts`.

### `TextComponent` (`src/types/document.ts`)

- Add optional `styleId?: StyleId` with a doc comment: present = the style's
  `font`/`fontSize`/`color` win at render and the block's own copies are inert
  (they resurface on detach). Not applicable to `Table`/`Divider` in this pass.

### `DocumentState` (`src/store/Document/DocumentReducer.ts`)

- Add `styles: Record<StyleId, TextStyle>` (empty `{}` in
  `initialDocumentState`; absent on old saves reads as empty).
- New actions:
  - `CREATE_STYLE` — payload `{ pageId, componentId, name }`. One action that
    (a) captures the block's current `font`/`fontSize`/`color` into a new
    `TextStyle` (`v4()` id, trimmed name), and (b) sets the block's `styleId`.
    Doing both here makes it exactly one undo step.
  - `SET_COMPONENT_STYLE` — payload `{ pageId, componentId, styleId }`. Sets the
    link **and** stamps the style's resolved values onto the block (decision 5).
  - `CLEAR_COMPONENT_STYLE` — payload `{ pageId, componentId }`. Removes
    `styleId`; the stamped values stay, so detach changes nothing visually.
  - `UPDATE_STYLE` — payload
    `{ styleId, changes: Partial<Pick<TextStyle, "font" | "fontSize" | "color">> }`.
    Redefines the style for all linked blocks. No delete action exists, by
    requirement.

## Rendering

- New resolver in `src/components/blockStyle.ts` (next to `leafSx`, which it
  feeds):

  ```ts
  typographyOf(component: TextBlock, styles: Record<StyleId, TextStyle>): {
    font?: BlockFont; fontSize?: number; color?: BlockColor;
  }
  ```

  If `component.styleId` exists in the map, its fields win; otherwise (and for a
  dangling id) the block's own fields are used. `highlight` and `align` are
  **not** part of a style and keep coming from the block.
- Call sites: `renderLeaf` and `InlineTextField` (the inline field must wrap
  identically to the leaf — the whole point of `blockStyle.ts`). They read
  `styles` via `DocumentStateContext`. The three leaves
  (`Heading`/`Body`/`ByLine`) are untouched — they already take override props.
- Absolute text objects (`AbsoluteBlock`) route through the same leaves/resolver
  for free.

## UI

- In `BlockContextMenu` (text rows only): a new `MenuItem` "Style" (MUI `Style`
  icon, `ChevronRight`) opening a **`StyleSubmenu`** in a new file
  `src/components/menus/BlockContextMenu/components/StyleSubmenu.tsx` (keeps
  `BlockContextMenu.tsx` under 400 lines). It contains:
  - A name `TextField` + "Create" affordance: creates a style from this block and
    links it.
  - The list of existing styles — name, `fontLabel`, size, a color chip — current
    one check-marked; clicking links the block.
  - A "Detach" item shown only when the block is styled.
- Typography controls on a styled block route through a small helper, e.g.
  `updateTypography(changes)`: dispatches `UPDATE_STYLE` for the block's
  `styleId` when linked, `UPDATE_COMPONENT` otherwise. Show the style name as
  secondary text on the Font row so redefinition isn't a surprise.

## Persistence (`src/store/Document/documentStorage.ts`)

- Follow the `favoriteFonts` pattern: `styles` is optional on the save; **no
  `SAVE_VERSION` bump** (absent on every pre-styles save, which reads as none).
- Validate: `styles` is a record of records; `id`/`name` strings, `font` a
  string, `fontSize` finite and run through `clampFontSize`, `color` through
  `isBlockColor`. Invalid *entries* are dropped (like normalize repairs), not
  whole-document rejection.
- In `validComponent`, accept an optional string `styleId` on text components. In
  `normalize`, strip `styleId`s that reference no surviving style, so no dangling
  links are ever saved.
- `LOAD_DOCUMENT` and undo/redo work unchanged; every new action flows through
  `historyReducer`'s default branch, and refusals/no-ops already burn no step.

## Explicitly out of scope

- Deleting styles (excluded by requirement), renaming styles, style application
  to `Table`/`Divider`, highlight/align in styles, global/cross-project style
  libraries.

## Implementation order

1. `src/types/style.ts` + `TextComponent.styleId` + `types/index.ts` export.
2. Reducer: `styles` on state, four new actions.
3. `typographyOf` resolver + wire into `renderLeaf` and `InlineTextField`.
4. `StyleSubmenu` component + "Style" row + `updateTypography` routing in
   `BlockContextMenu`.
5. `documentStorage.ts` validation/normalization.
6. Verify: `npm run lint`, `npm run build` (`tsc -b` strict), and a manual
   `npm run dev` pass — create a style, link a second block, edit the style from
   either block and watch both restyle, detach, reload to confirm the save
   round-trips, and confirm undo steps are single.
