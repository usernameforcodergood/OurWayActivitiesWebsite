/**
 * Light / dark mode (colours: theme.css tokens, light overrides in palettes.css).
 *
 * Dark is ALWAYS the default: every new visit opens in dark mode, and the
 * device's light/dark setting is deliberately ignored. The navbar toggle can
 * switch to light ("Mist & Forest", <html data-palette="light">); that choice
 * lasts for the current visit only (sessionStorage), so the next visit starts
 * dark again.
 */
export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "ow-theme";

export function applyThemeMode(mode: ThemeMode) {
  const d = document.documentElement;
  if (mode === "light") d.setAttribute("data-palette", "light");
  else d.removeAttribute("data-palette");
}

/** Runs before first paint, so a light choice within this visit never flashes dark. */
export const themeScript = `try{localStorage.removeItem('${THEME_STORAGE_KEY}');if(sessionStorage.getItem('${THEME_STORAGE_KEY}')==='light')document.documentElement.setAttribute('data-palette','light')}catch(e){}`;
