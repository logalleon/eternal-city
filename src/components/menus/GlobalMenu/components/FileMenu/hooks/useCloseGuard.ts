import { useEffect } from "react";

/**
 * The main process bounces the window close here, because only the file menu
 * knows whether there is anything to lose. Clean closes go straight through;
 * dirty ones hand off to the caller to ask.
 */
export const useCloseGuard = (dirty: boolean, onDirtyClose: () => void) => {
  useEffect(() => {
    const bridge = window.candlelight;
    if (!bridge) return;
    return bridge.onCloseRequested(() => {
      if (dirty) onDirtyClose();
      else bridge.closeApp();
    });
  }, [dirty, onDirtyClose]);
};
