import { useEffect } from "react";
import { inElectron } from "../../../../../../store/Document";
import { fileName } from "../fileMenuUtils";

/**
 * The shell's title bar: dirty dot, file name, app name. Browser tabs keep
 * the page title from index.html.
 */
export const useWindowTitle = (filePath: string | null, dirty: boolean) => {
  useEffect(() => {
    if (!inElectron()) return;
    document.title = `${dirty ? "• " : ""}${fileName(filePath)} — Eternal City Zine Editor`;
  }, [filePath, dirty]);
};
