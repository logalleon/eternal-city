# Chrome tangent — alt print-shop references

Branch `design/alt-chrome`, started 2026-10-22. A restyle of the app's own chrome, not the
zine. Everything here is reversible: the theme, one stylesheet, and the toolbar's grouping.

## References

Observed in a headless browser (computed CSS and screenshots), not from memory.

**Desert Island, Brooklyn** — https://www.desertislandbrooklyn.com/ (Squarespace)
- Flat riso-yellow page, `#FFF200`, black ink, red accent in the artwork only.
- One display face, "Tapeworm" (Squarespace custom), uppercase everywhere: 37px headings
  tracked 0.075em, nav at 9.75px tracked 0.2em.
- Wordmark in a black-ruled white box beside a hand-drawn plane; a winking GIF as the one
  animated detail.
- Centered single column, hand-cut cloud-shaped white panels, a patterned border strip as the
  footer rule, outlined uppercase button ("Sell your work at Desert Island").
- Mood: two-color screenprint poster.

**Haus Nostromo** — https://hausnostromo.com/ (Shopify, "austere" theme)
- Bone-white paper, near-black ink `#030303`, grey-green panels.
- Crimson Text (Google, OFL) at 18px for all UI, 68px for headings; GT Standard Mono for
  small labels and prices.
- 1px hairline rules between full-bleed sections and between grid cells, so the page reads as
  a ruled table. No radius anywhere.
- Numbered navigation list (1 Home … 6 Blog Bodies), a scrolling announcement ticker, a row
  of small engravings as a section divider, outlined "Discover" buttons.
- Mood: small-press catalogue, bookish and occult.

**Shared moves:** hairline rules, no radius, outlined controls, flat paper grounds, tracked
uppercase small labels, one display face used sparingly, one playful signature detail.

## What the branch does

- **Toolbar as a ruled table.** Each department is a `MenuGroup` cell: a 9px tracked Oswald
  label over its controls, a hairline on the right. Rows: File · Pages · Paper, then Mode · View ·
  Proof · Type · Desk. Fits the 1280px Electron window without wrapping (1255 / 1189 px).
- **Wordmark as a stuck-on label.** Permanent Marker in a hairline box with a 3px hard offset
  shadow (misregistered second color), tilted −2°.
- **Pinked bottom edge.** Ink teeth hang off the bar through an SVG mask, so they follow the
  chrome ink.
- **Tracked caps on every control.** Special Elite 12px, 0.05em, uppercase, for buttons and
  toggles. (11px at first; raised to the 12px floor the survey argues for.) Page and sheet captions use the Oswald label voice.
- **Hover is a lift, press is inversion.** A 2px hard offset shadow on hover (the wordmark's
  shadow, so controls read as stuck-on labels); ink for paper on press and on selected toggles.
  Menu rows invert on hover, except rows holding a field or toggle group. No fades, no transitions.
  (First cut inverted every hover; dropped after the survey below flagged the strobe.)
- **Menus are boxes.** 1px ink border, no shadow. Snackbars invert. Chips lose their radius.
- **Desk presets.** Riso (`#000` on `#FFF200`), Bone (`#030303` on `#F3F1EA`), Night (bone ink
  on `#111`) at the top of the Editor menu. Each sets ink and paper in one action; the picker
  below still fine-tunes.

## Not done, worth trying

- A hand-drawn wordmark SVG instead of Permanent Marker (ties to the icon work in
  suggestions.md).
- A one-line status strip under the bar — file name, pages, sheets, unsaved — in the label
  voice. A scrolling ticker would wear thin over an hour; keep it static.
- Numbered cells (01 File, 02 Pages…) à la Nostromo. Skipped because Pages and Type hide in
  View mode and the numbers would jump.
- Hairline grid on the desk: faint rules behind the pages like a cutting mat.
- A signature animated detail: the wordmark's flame flickering on save, nothing more.

## Survey: seven more sites in the family

Read from each site's CSS by an agent on 2026-10-22, so the values are measured. Generic
Squarespace/Shopify/WordPress shops (Mississippi Records, Silver Sprocket, Fantagraphics, D&Q,
Secret Headquarters, Breakdown, Microcosm, Colour Code) were checked and skipped. Dead or
blocked: Floating World, Domino, Rough Trade, Retrofit, Primary Information, Cometbus; Landfill
Editions' domain is hijacked.

- **Printed Matter** (printedmatter.org, custom) — Arial 14px; magenta `#e90c8c` on outline
  buttons and live nav, hover fills `#ff0`; `2px solid #000` and `1px dotted #000` rules carry
  the design; live analog clock in the masthead. A library catalog card hit with a highlighter.
- **Nieves** (nieves.ch, custom) — Helvetica ~13px only; green `#14cd14` for prices and buttons,
  transparent until `:active` fills; active nav gets a "•" via `::after`; covers carry a hard
  `2px 2px 2px` shadow. A Swiss order sheet marked with one green pen.
- **Secret Riso Club** (secretrisoclub.com, Cargo) — Diatype/Diatype Mono; marquee of
  "Bookstore ◆ Risograph ◆ …", 26 GIFs, an 8s spinning badge, lilac `rgb(212,136,224)` and
  acid `#e3ff00`. A riso studio's bulletin board, scrolling.
- **Wendy's Subway** (wendyssubway.com, custom) — UM Typewriter for nav and buttons, Arial
  Rounded for the menu, Galliard body; black, red `#ed2024`, yellow `#fcee18`; a fixed 48px
  yellow nav; `9px solid #fcee18` breaker rules; cards on speckle, marble and paper GIF
  textures. A mimeographed flyer with a highlighter stripe.
- **Hard Wax** (hardwax.com, custom) — Wotfard ~12.8px; charcoal desk `#2a2a2a`, warm panels
  `#fcfcf7`, rules `#6a6a64`; one dense list with `border-top` between rows; hover paints a block
  behind the label. A price list taped to a black wall.
- **2dcloud** (2dcloud.com, Shopify, ~900 chars of CSS) — system monospace, white on black,
  everything centered and lowercase, native `<details>` sections, no borders. A terminal reading
  you a catalogue.
- **Issue Press** (issue.press, Nuxt + Shopify) — DM Mono meta, DM Sans body, Inknut Antiqua
  wordmark; "natural" paper `rgb(251,247,239)`; the riso ink palette declared as CSS variables
  (fluorescent pink `rgb(255,72,176)`, fluorescent yellow `rgb(247,255,0)`, federal blue…). A
  tidy riso shop with its ink drawer labeled.

Also notable: Kodoji Press (Courier with 2pt tracking, random pastel stripes on load), Dischord
(Arial 12px, red fills on hover, dashed rules, dates as "08.26.26"), Quimby's (American Typewriter
nav on plum), Peow (marker-highlight bar growing under links on hover), Are.na (the one tool,
tokenized grays and `mix-blend-mode` per theme).

### Recurring moves

1. One sans at 12–14px does the chrome; a display face appears only in the wordmark.
2. Hairline rules between groups instead of cards or shadows.
3. Square boxes, `1px solid currentColor`, 2px for the primary; dotted as a secondary variant.
4. Hover is a fill or a block, not a tint. (Adopted as press/selected; see above.)
5. One acid yellow reserved for hover, selected, or `mark`.
6. One saturated accent for the single live value: price, status, active.
7. Warm paper, not `#fff`, for panels; a dark desk behind. (The Bone and Night presets.)
8. Active state as an underline or a glyph, not a pill.
9. Monospace for numbers and meta at 11–12px with slight tracking.
10. Tiny typed-caps chips for state.
11. Texture and hard shadows belong to objects, never chrome: speckle or paper behind the
    pages, not in the bar.

### Cautions for an app, and what changed because of them

1. Motion in persistent chrome (marquees, spinners, blink, random colors) fatigues over an
   hour. The branch has none; the status-strip idea above stays static.
2. Inversion on every hover strobes across a dense toolbar. Changed: hover now lifts, press
   and selected invert.
3. Sub-12px type and display faces throughout the bar. Changed: labels raised to 12px; the
   marker face stays on the wordmark only.

### Open-licensed faces worth a try

- Wordmark: Dela Gothic One (OFL, Google; Peow's "blocky"), Inknut Antiqua (OFL; Issue
  Press's wordmark), Archivo Black (OFL).
- UI sans at 12–13px: TeX Gyre Heros (GUST, the free Helvetica), Public Sans (OFL),
  Instrument Sans (OFL).
- Meta and numbers: DM Mono (OFL), 300–500, holds at 11–12px. Candidate for zoom %, page
  numbers, dimensions.
- Typewriter flavor: Courier Prime (OFL, already bundled).
- Rough grotesk: Karrik (OFL, Velvetyne), deliberately imperfect; test at 12px first.
