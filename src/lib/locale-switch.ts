import { THEME_STORAGE_KEY } from "./palette";
import type { ScrollAnchor } from "./scroll-anchor";

/**
 * Language switch hand-off. The switcher records where the visitor is and fades
 * the page content out; SmoothScroll, on arrival at the translated page, puts
 * the same content back on screen and fades it in. The header stays put.
 *
 * Switching language changes the [locale] root layout's param, so Next mounts
 * a fresh copy of the layout (keeping the old one hidden) and React re-acquires
 * <html>, dropping every attribute it did not render itself. That is why the fade lives in a constructed stylesheet
 * (document.adoptedStyleSheets, which React never touches) rather than in a
 * class on <html>, and why restoreRootState() puts the pre-paint state back.
 */

const OUT_MS = 160;
const IN_MS = 340;
const SAFETY_MS = 5000;
const TARGETS = "body > main, body > footer";
const OUT_CSS = `${TARGETS}{opacity:0;transition:opacity ${OUT_MS}ms ease-out}`;
const IN_CSS = `${TARGETS}{opacity:1;transition:opacity ${IN_MS}ms cubic-bezier(0.16,1,0.3,1)}`;

let pending: { path: string; anchor: ScrollAnchor } | null = null;
let fading = false;
let timer = 0;
let sheet: CSSStyleSheet | null = null;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sets the fade rules, or removes them (null). Without support: no fade. */
function setFade(css: string | null) {
  try {
    sheet ??= new CSSStyleSheet();
    const others = document.adoptedStyleSheets.filter((s) => s !== sheet);
    if (css === null) {
      document.adoptedStyleSheets = others;
      fading = false;
      return;
    }
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...others, sheet];
    fading = true;
  } catch {
    fading = false;
  }
}

/** Starts the switch to `path`; resolves when it is time to navigate. */
export function beginLocaleSwitch(path: string, anchor: ScrollAnchor): Promise<void> {
  pending = { path, anchor };
  window.clearTimeout(timer);
  // Never leave the page faded out if the navigation fails or is abandoned.
  timer = window.setTimeout(() => {
    pending = null;
    setFade(null);
  }, SAFETY_MS);
  if (reducedMotion()) return Promise.resolve();
  setFade(OUT_CSS);
  return new Promise((resolve) => window.setTimeout(resolve, fading ? OUT_MS : 0));
}

/** The anchor to restore when arriving at `path` from the language switcher. */
export function takeLocaleSwitch(path: string): ScrollAnchor | undefined {
  if (pending?.path !== path) return undefined;
  const { anchor } = pending;
  pending = null;
  return anchor;
}

/** Fades the (repositioned) content back in. No-op outside a switch. */
export function endLocaleSwitch() {
  if (!fading) return;
  window.clearTimeout(timer);
  setFade(IN_CSS);
  timer = window.setTimeout(() => setFade(null), IN_MS);
}

/**
 * Re-applies what the inline pre-paint scripts in the locale layout set on
 * <html> (motion flag, light palette), which a root-layout re-mount drops.
 * Idempotent, so it is safe to call on every arrival.
 */
export function restoreRootState() {
  const root = document.documentElement;
  if (!reducedMotion()) root.classList.add("js-motion");
  try {
    if (sessionStorage.getItem(THEME_STORAGE_KEY) === "light") root.setAttribute("data-palette", "light");
  } catch {
    /* storage unavailable: dark, the default */
  }
}
