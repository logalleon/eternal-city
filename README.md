# Eternal City Zine Editor

A lightweight, web-based zine-making tool: text, images, page sizes, bleed
guides, and zine-layout export for home printing. A printable artifact is the
output — every design decision is measured against "does this help someone lay
out a zine and print it at home?"

## Running

```sh
npm install
npm run dev        # launches the Electron desktop app with HMR
```

The same renderer also runs as a plain web app: with `npm run dev` going, open
the dev-server URL it prints in any browser tab. The file commands degrade
there — Open is a file picker, Save As is a download, Save writes to the browser's own storage (IndexedDB)
instead of a document on disk.

## Documents

Saves are a single JSON file (`.ecze.json`; older `.candlelight.json` files still open), written and read by the
Electron shell via native open/save dialogs. ⌘S / ⇧⌘S / ⌘O work through the
native File menu.

## Building a local app

```sh
npm run build:app  # dist/ + dist-electron/ + an unsigned .app in release/
```

**DIY disclaimer:** builds are unsigned. macOS Gatekeeper will warn the first
time you open one — right-click → Open (or `xattr -c` on the .app) to get past
it. No notarization, no auto-update; this is a personal tool shared as-is,
without warranty.

I built this tool out of my own dissastifaction with the existing editors out there. Some felt incredibly heavy for what the spirit of a zine should be (i.e. InDesign, Scribus). Others just felt inaddequate for what I was trying to do (Pages, I'm looking at you and your clunky, not-true-to-form print sizes).
