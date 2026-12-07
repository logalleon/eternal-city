import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { app, BrowserWindow, dialog, ipcMain, Menu } from "electron";

/**
 * @generated — Electron main process. Owns the window, the native menu, and
 * every filesystem touch; the renderer only ever sees the typed bridge from
 * preload.ts. Security posture: contextIsolation on, nodeIntegration off,
 * sandbox on — a compromised renderer reaches nothing but the channels here,
 * and each one validates its payload before touching disk.
 */

const FILE_FILTERS = [
  {
    name: "Eternal City Zine Editor document",
    // The old extension stays so documents saved before the rename still open.
    extensions: ["ecze.json", "candlelight.json", "json"],
  },
];

// import.meta over __dirname: the bundle is ESM (package type module), where
// __dirname does not exist.
const bundleRoot = path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;
// Set once the renderer has answered the dirty-close guard, so the next close
// event is allowed through.
let forceClose = false;

const send = (channel: string, payload?: unknown) => {
  mainWindow?.webContents.send(channel, payload);
};

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 900,
    title: "Eternal City Zine Editor",
    webPreferences: {
      // .cjs because a sandboxed preload must be unambiguous CommonJS.
      preload: path.join(bundleRoot, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
  // The renderer owns the dirty flag, so a close is bounced to it exactly
  // once; if it answers "quit" the flag is set and this lets it through.
  mainWindow.on("close", (event) => {
    if (forceClose || !mainWindow) return;
    event.preventDefault();
    send("app:close-requested");
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(bundleRoot, "../dist/index.html"));
  }
};

// File actions send to the renderer rather than acting here, because only it
// knows whether the document is dirty and where the flow's confirmation
// dialog lives. Roles everywhere else: the standard Edit menu is what makes
// the keyboard work in the text editor under macOS.
const buildMenu = () =>
  Menu.buildFromTemplate([
    { role: "appMenu" },
    {
      label: "File",
      submenu: [
        {
          label: "New",
          accelerator: "CmdOrCtrl+N",
          click: () => send("menu:action", "new"),
        },
        {
          label: "Open…",
          accelerator: "CmdOrCtrl+O",
          click: () => send("menu:action", "open"),
        },
        { type: "separator" },
        {
          label: "Save",
          accelerator: "CmdOrCtrl+S",
          click: () => send("menu:action", "save"),
        },
        {
          label: "Save As…",
          accelerator: "CmdOrCtrl+Shift+S",
          click: () => send("menu:action", "save-as"),
        },
        { type: "separator" },
        { role: "close" },
      ],
    },
    {
      // Custom rather than `role: "editMenu"`: the role's undo/redo drive the
      // webContents' native editing stack, which knows nothing about
      // DocumentState. The renderer decides whether ⌘Z is a document undo or
      // (with an editor open) a native undo of the focused field's draft.
      label: "Edit",
      submenu: [
        {
          label: "Undo",
          accelerator: "CmdOrCtrl+Z",
          click: () => send("menu:action", "undo"),
        },
        {
          label: "Redo",
          accelerator: "CmdOrCtrl+Shift+Z",
          click: () => send("menu:action", "redo"),
        },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    { role: "viewMenu" },
    { role: "windowMenu" },
  ]);

const asRecord = (value: unknown): Record<string, unknown> | null =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;

const registerIpc = () => {
  ipcMain.handle("file:open", async () => {
    const picked = await dialog.showOpenDialog(mainWindow ?? undefined, {
      properties: ["openFile"],
      filters: FILE_FILTERS,
    });
    if (picked.canceled || picked.filePaths.length === 0) return null;
    const [filePath] = picked.filePaths;
    try {
      return { path: filePath, contents: await fs.readFile(filePath, "utf8") };
    } catch (error) {
      return { error: String(error) };
    }
  });

  ipcMain.handle("file:save", async (_event, payload: unknown) => {
    const body = asRecord(payload);
    if (!body || typeof body.path !== "string" || typeof body.contents !== "string") {
      return { error: "Malformed save request" };
    }
    try {
      await fs.writeFile(body.path, body.contents, "utf8");
      return { path: body.path };
    } catch (error) {
      return { error: String(error) };
    }
  });

  ipcMain.handle("file:save-as", async (_event, payload: unknown) => {
    const body = asRecord(payload);
    if (!body || typeof body.contents !== "string") {
      return { error: "Malformed save request" };
    }
    const picked = await dialog.showSaveDialog(mainWindow ?? undefined, {
      filters: FILE_FILTERS,
      defaultPath: "Untitled.ecze.json",
    });
    if (picked.canceled || !picked.filePath) return null;
    try {
      await fs.writeFile(picked.filePath, body.contents, "utf8");
      return { path: picked.filePath };
    } catch (error) {
      return { error: String(error) };
    }
  });

  ipcMain.handle("export:pdf", async () => {
    const window = mainWindow;
    if (!window) return { error: "No window to print" };
    const picked = await dialog.showSaveDialog(window, {
      filters: [{ name: "PDF", extensions: ["pdf"] }],
      defaultPath: "Untitled.pdf",
    });
    if (picked.canceled || !picked.filePath) return null;
    try {
      // The renderer's @media print rules hide the live view and reveal the
      // print document; CSS owns the paper size, so vector text and exact
      // geometry come along for free.
      const pdf = await window.webContents.printToPDF({
        preferCSSPageSize: true,
        printBackground: true,
      });
      await fs.writeFile(picked.filePath, pdf);
      return { path: picked.filePath };
    } catch (error) {
      return { error: String(error) };
    }
  });

  ipcMain.on("app:close", () => {
    forceClose = true;
    app.quit();
  });
};

app.whenReady().then(() => {
  Menu.setApplicationMenu(buildMenu());
  registerIpc();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// A local single-user tool: quitting with the window is the least surprising
// behavior, even on macOS.
app.on("window-all-closed", () => {
  app.quit();
});