import { contextBridge, ipcRenderer } from "electron";
import type { CandlelightBridge } from "../src/types/electron";

/**
 * @generated — The whole renderer-visible surface of the Electron shell. Typed
 * against the shared contract in src/types/electron.ts, which is also what
 * declares `window.candlelight` for the rest of the app.
 */
const api: CandlelightBridge = {
  open: () => ipcRenderer.invoke("file:open"),
  save: (path, contents) => ipcRenderer.invoke("file:save", { path, contents }),
  saveAs: (contents) => ipcRenderer.invoke("file:save-as", { contents }),
  exportPdf: () => ipcRenderer.invoke("export:pdf"),
  closeApp: () => ipcRenderer.send("app:close"),
  onMenuAction: (callback) => {
    const listener = (_event: unknown, action: unknown) => callback(action as never);
    ipcRenderer.on("menu:action", listener);
    return () => ipcRenderer.off("menu:action", listener);
  },
  onCloseRequested: (callback) => {
    const listener = () => callback();
    ipcRenderer.on("app:close-requested", listener);
    return () => ipcRenderer.off("app:close-requested", listener);
  },
};

contextBridge.exposeInMainWorld("candlelight", api);