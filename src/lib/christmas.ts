export const CHRISTMAS_STORAGE_KEY = "christmas-theme";

export function readChristmasEnabled(): boolean {
  try {
    return localStorage.getItem(CHRISTMAS_STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

export function applyChristmasTheme(enabled: boolean) {
  if (enabled) document.documentElement.dataset.christmas = "on";
  else delete document.documentElement.dataset.christmas;
}

export function persistChristmasTheme(enabled: boolean) {
  try {
    if (enabled) localStorage.setItem(CHRISTMAS_STORAGE_KEY, "on");
    else localStorage.removeItem(CHRISTMAS_STORAGE_KEY);
  } catch {
    // Private mode and blocked storage still toggle for this page.
  }
}

/** Inline script — run before paint so a saved Christmas theme does not flash off. */
export const christmasInitScript = `(function(){try{if(localStorage.getItem("${CHRISTMAS_STORAGE_KEY}")==="on")document.documentElement.dataset.christmas="on";}catch(e){}})();`;
