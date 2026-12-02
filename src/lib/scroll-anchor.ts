/**
 * Scroll anchors: remember *where in the content* the visitor is rather than a
 * raw pixel offset, so the place survives a language switch (Greek and English
 * wrap to different heights) and a reload.
 *
 * An anchor is the chain of in-flow elements under a reading line 30% down the
 * viewport, from <body> to the deepest element there, each with how far through
 * it the line falls. Both languages render the same components, so the chain
 * resolves on the translated page; restoring uses the deepest level that still
 * matches, at the same fraction of its (new) height.
 */

type Level = { i: number; tag: string; f: number };
export type ScrollAnchor = { levels: Level[]; ratio: number; y: number };

const READING_LINE = 0.3;
const MAX_DEPTH = 24;
const SKIP = new Set(["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT", "LINK", "META", "NEXT-ROUTE-ANNOUNCER"]);
const STORAGE_KEY = "ow:scroll";
const STORAGE_LIMIT = 30;

const readingLine = () => window.innerHeight * READING_LINE;
const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

/** Children that take part in the chain: rendered ones only, because Next
 *  keeps the previous language's page mounted but hidden (display: none) next
 *  to the current one. A GSAP pin spacer counts as the element it wraps, so a
 *  chain recorded with a pinned section still resolves before the new page's
 *  ScrollTriggers have created their spacers. */
function chainChildren(el: Element): Element[] {
  const out: Element[] = [];
  for (const c of el.children) {
    if (SKIP.has(c.tagName) || c.getClientRects().length === 0) continue;
    out.push(c.classList.contains("pin-spacer") && c.firstElementChild ? c.firstElementChild : c);
  }
  return out;
}

/** The box that scrolls past the reading line: for a pinned section that is
 *  its spacer (which spans the whole pinned scroll range), not the fixed panel. */
function box(el: Element): Element {
  const parent = el.parentElement;
  return parent?.classList.contains("pin-spacer") ? parent : el;
}

function inFlow(el: Element): boolean {
  if (box(el) !== el) return true;
  const { position } = getComputedStyle(el);
  return position !== "fixed" && position !== "absolute" && position !== "sticky";
}

export function captureAnchor(): ScrollAnchor {
  const y = window.scrollY;
  const max = maxScroll();
  const anchor: ScrollAnchor = { levels: [], ratio: max > 0 ? y / max : 0, y };
  if (y <= 1) return anchor;

  const line = readingLine();
  let el: Element = document.body;
  for (let depth = 0; depth < MAX_DEPTH; depth++) {
    const kids = chainChildren(el);
    let found = false;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i];
      const r = box(k).getBoundingClientRect();
      if (r.height <= 0 || r.top > line || r.bottom <= line || !inFlow(k)) continue;
      anchor.levels.push({ i, tag: k.tagName, f: (line - r.top) / r.height });
      el = k;
      found = true;
      break;
    }
    // Stop at a pinned section: inside it, position is the pin's progress.
    if (!found || box(el) !== el) break;
  }
  return anchor;
}

/** The scroll offset that puts the anchored content back on the reading line. */
export function anchorTop(anchor: ScrollAnchor): number {
  const max = maxScroll();
  if (anchor.y <= 1) return 0;
  if (anchor.ratio >= 0.999) return max; // at the very end: stay at the end

  let el: Element = document.body;
  let best: { el: Element; f: number } | null = null;
  for (const level of anchor.levels) {
    const k = chainChildren(el)[level.i];
    if (!k || k.tagName !== level.tag) break;
    best = { el: k, f: level.f };
    el = k;
  }
  if (!best) return Math.round(anchor.ratio * max);

  const r = box(best.el).getBoundingClientRect();
  const top = window.scrollY + r.top + best.f * r.height - readingLine();
  return Math.min(max, Math.max(0, Math.round(top)));
}

/* Per-tab memory, keyed by pathname, for reloads and back/forward. --------- */

function readStore(): Record<string, ScrollAnchor> {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}") as Record<string, ScrollAnchor>;
  } catch {
    return {};
  }
}

export function saveAnchor(path: string, anchor: ScrollAnchor) {
  try {
    const store = readStore();
    delete store[path]; // re-insert so the most recent paths are kept
    store[path] = anchor;
    const keys = Object.keys(store);
    for (const k of keys.slice(0, Math.max(0, keys.length - STORAGE_LIMIT))) delete store[k];
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage unavailable: positions just aren't remembered */
  }
}

export function loadAnchor(path: string): ScrollAnchor | null {
  return readStore()[path] ?? null;
}
