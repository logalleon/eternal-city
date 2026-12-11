# Eternal City Zine Editor

A lightweight, web-based zine-making tool: text, images, page sizes, bleed
guides, and zine-layout export for home printing.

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

Saves are a single JSON file (`.eternal.json`).

## Instructions for use

Most of the context of the app happens blocks. To create a block, hover over a portion of the page and click the "+" menu. This allows you to add text blocks, image blocks, dividers, etc.

To quickly edit a text block, hover over it and press "e". You can also edit through the context menu (right-click).

Blocks all have context menus. Right-click on the block in question to highlight it and show its context menu.

You can also absolutely position blocks. When this happens, you'll see the block appear as an object in a list below the page that it's on. You can drag it around and have it span the page.

I'll probably do a short video on the editor at some point, too.

## Building a local app

```sh
npm run build:app  # dist/ + dist-electron/ + an unsigned .app in release/
```

**DIY disclaimer:** builds are unsigned. macOS Gatekeeper will warn the first
time you open one — right-click → Open (or `xattr -c` on the .app) to get past
it. No notarization, no auto-update; this is a personal tool shared as-is,
without warranty.

I built this tool out of my own dissastifaction with the existing editors out there. Some felt incredibly heavy for what the spirit of a zine should be (i.e. InDesign, Scribus). Others just felt inaddequate for what I was trying to do (Word, Pages).
