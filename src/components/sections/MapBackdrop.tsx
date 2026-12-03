"use client";

import { useEffect, useId, useRef, useState } from "react";
import { gsap, useGSAP, MQ, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import {
  GLYPHS,
  GROUND,
  LINE_COLOR,
  TRAIL_COLOR,
  curveThrough,
  pathOf,
  roundedPath,
  samplePoints,
  type Glyph,
  type GlyphName,
  type Pt,
  type Seg,
} from "./mapArt";

/** x0, y0, x1, y1 in pixels of the section. */
type Box = [number, number, number, number];

type Theme = Record<"big" | "medium" | "small", GlyphName[]>;

/**
 * Only trees, little houses and mountains, with a slightly different mix per
 * stretch, top to bottom: nature (peaks, forests), culture (hamlets), people
 * (homesteads among the trees) and place (houses under the mountains).
 */
const THEMES: Theme[] = [
  { big: ["mountains", "peak"], medium: ["forest", "grove"], small: ["pine", "tallPine", "pine"] },
  { big: ["hamlet", "mountains"], medium: ["cottage", "grove", "house"], small: ["pine", "cottage", "pine"] },
  { big: ["homestead", "mountains"], medium: ["forest", "cottage"], small: ["pine", "tallPine", "house"] },
  { big: ["hamlet", "mountains"], medium: ["homestead", "peak", "grove"], small: ["pine", "cottage", "pine"] },
];

/**
 * Placement passes per stretch: at most this many glyphs of each size
 * (phones, then larger screens), kept well apart so the map stays airy.
 */
const TIERS = [
  { key: "big", size: [0.95, 1.2], tries: 120, max: [1, 2] },
  { key: "medium", size: [0.9, 1.15], tries: 240, max: [1, 3] },
  { key: "small", size: [0.85, 1.1], tries: 240, max: [2, 4] },
] as const;

/**
 * How the dashed route runs:
 * - "rows": down beside the copy of each [data-map-row] block (the «Τι
 *   ανακαλύπτεις» story), in the gutter towards its photo.
 * - "stops": through the photos of a card grid, row by row, like stops on a
 *   trail: hidden under each photo, seen in the gaps between them and along
 *   the side margins. No photos (or no clear lane): scenery only.
 */
export type MapRoute = "rows" | "stops";

type Placed = { id: number; glyph: Glyph; x: number; y: number; s: number; flip: boolean };

type Layout = {
  w: number;
  h: number;
  mobile: boolean;
  route: { d: string; start: Pt; end: Pt } | null;
  items: Placed[];
};

/** Small seeded random generator, so the same width always draws the same map. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An element's box in the section's own coordinates, ignoring scroll and transforms (parallax). */
function boxOf(el: Element | null, root: HTMLElement): Box | null {
  if (!(el instanceof HTMLElement) || !el.offsetParent) return null;
  let x = 0;
  let y = 0;
  let e: HTMLElement | null = el;
  while (e && e !== root) {
    x += e.offsetLeft;
    y += e.offsetTop;
    e = e.offsetParent as HTMLElement | null;
  }
  return e === root ? [x, y, x + el.offsetWidth, y + el.offsetHeight] : null;
}

const overlaps = (a: Box, b: Box, gap: number) =>
  a[0] < b[2] + gap && a[2] > b[0] - gap && a[1] < b[3] + gap && a[3] > b[1] - gap;

const near = ([x, y]: Pt, b: Box, gap: number) => x > b[0] - gap && x < b[2] + gap && y > b[1] - gap && y < b[3] + gap;

const inside = (a: Box, b: Box) => a[0] >= b[0] && a[2] <= b[2] && a[1] >= b[1] && a[3] <= b[3];

const round = (n: number) => Math.round(n * 10) / 10;

const boxes = (els: Iterable<Element>, root: HTMLElement) =>
  [...els].map((el) => boxOf(el, root)).filter((b): b is Box => !!b && b[2] - b[0] > 1 && b[3] - b[1] > 1);

/** The copy and controls of a section: every element with text of its own (its block, for inline text), and form controls. */
function copyOf(root: HTMLElement, skip: Element) {
  const found = new Set<Element>();
  for (const el of root.querySelectorAll("*")) {
    if (skip.contains(el)) continue;
    if (el.matches("[data-map-avoid], [data-map-text], button, input, select, textarea, video")) found.add(el);
    else if ([...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())) {
      let e = el;
      while (e.parentElement && e.parentElement !== root && getComputedStyle(e).display === "inline") e = e.parentElement;
      found.add(e);
    }
  }
  return boxes(found, root);
}

/** Photos (and photo placeholders, marked data-map-stop) big enough to be stops on the route, each counted once. */
function photosOf(root: HTMLElement, skip: Element) {
  const seen = new Set<string>();
  return boxes(
    [...root.querySelectorAll("img, [data-map-stop]")].filter((el) => !skip.contains(el)),
    root,
  ).filter((b) => {
    const key = b.map(Math.round).join();
    if (b[2] - b[0] < 80 || b[3] - b[1] < 60 || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * "rows": a route that starts under the heading, then runs beside each
 * block's text (in the gutter towards the photo; along the edge on phones)
 * and swings across between blocks. One stretch of scenery per block.
 */
function rowsPlan(root: HTMLElement, w: number, h: number, mobile: boolean) {
  const rows = [...root.querySelectorAll<HTMLElement>("[data-map-row]")];
  const pts: Pt[] = [];
  const push = (p: Pt) => {
    const last = pts.at(-1);
    if (!last || p[1] > last[1] + 12) pts.push([round(p[0]), round(p[1])]);
  };
  const tops: number[] = [];
  rows.forEach((row, i) => {
    const rb = boxOf(row, root);
    const t = boxOf(row.querySelector("[data-map-text]"), root);
    if (!rb || !t) return;
    tops.push(rb[1]);
    const textRight = (t[0] + t[2]) / 2 > w / 2;
    const x = mobile ? (i % 2 === 0 ? t[0] / 2 : (t[2] + w) / 2) : textRight ? t[0] - 48 : t[2] + 48;
    const style = getComputedStyle(row);
    if (i === 0) push([x, rb[1] + (parseFloat(style.paddingTop) || 0) * 0.55]);
    push([x, t[1] - 28]);
    if (!mobile) push([x + (textRight ? -10 : 10), (t[1] + t[3]) / 2]);
    push([x, t[3] + 28]);
    if (i === rows.length - 1) {
      push([mobile ? w / 2 : x + 72, rb[3] - (parseFloat(style.paddingBottom) || 0) * 0.5]);
    }
  });
  if (pts.length < 2) return null;
  return {
    segs: curveThrough(pts),
    start: pts[0],
    end: pts.at(-1)!,
    bands: tops.map((y0, i): [number, number] => [i === 0 ? 0 : y0, tops[i + 1] ?? h]),
  };
}

/**
 * "stops": photos grouped into rows, visited left to right, then right to
 * left on the next row (a snake), changing rows along the side margins. It
 * starts above the copy in the left margin and ends with the X in the space
 * under the last row. Null when there is no lane clear of the copy.
 */
function stopsRoute(photos: Box[], copy: Box[], w: number, h: number, mobile: boolean) {
  const all = [...photos, ...copy];
  const left = Math.min(...all.map((b) => b[0]));
  const right = Math.max(...all.map((b) => b[2]));
  const top = Math.min(...all.map((b) => b[1]));
  const bottom = Math.max(...all.map((b) => b[3]));
  if (left < 12 || w - right < 12 || top < 48 || h - bottom < 72) return null;
  const lanes = [left / 2, (right + w) / 2];

  const rows: Box[][] = [];
  for (const p of [...photos].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
    const row = rows.at(-1);
    if (row && Math.abs(row[0][1] - p[1]) < 12) row.push(p);
    else rows.push([p]);
  }

  const cx = (b: Box) => (b[0] + b[2]) / 2;
  const cy = (b: Box) => (b[1] + b[3]) / 2;
  const start: Pt = [lanes[0], top * 0.45];
  const pts: Pt[] = [start];
  let side = 0;
  for (const row of rows) {
    row.sort((a, b) => (side ? b[0] - a[0] : a[0] - b[0]));
    pts.push([lanes[side], cy(row[0])]);
    for (const p of row) pts.push([cx(p), cy(p)]);
    side = 1 - side;
    pts.push([lanes[side], cy(row.at(-1)!)]);
  }
  const endY = bottom + (h - bottom) * 0.45;
  const inset = mobile ? 44 : 96;
  const end: Pt = [side ? right - inset : left + inset, endY];
  pts.push([lanes[side], endY], end);

  const segs = roundedPath(pts, mobile ? 18 : 40);
  const clear = mobile ? 5 : 10;
  const ok = samplePoints(segs, 8, true).every(
    (p) => p[0] > 3 && p[0] < w - 3 && !copy.some((b) => near(p, b, clear)),
  );
  return ok ? { segs, start, end } : null;
}

/**
 * Reads where the copy and photos of the section are, then plans the map:
 * the dashed route, and glyphs scattered over the free ground around it,
 * each kept off the copy, the route and each other.
 */
function planMap(root: HTMLElement, skip: Element, kind: MapRoute, seed: number): Layout | null {
  const w = root.offsetWidth;
  const h = root.offsetHeight;
  if (!w || !h) return null;
  const mobile = w < 768;

  let route: { segs: Seg[]; start: Pt; end: Pt } | null = null;
  let hard: Box[];
  // Photos in a card grid: a glyph may stand behind one (its foot hidden by the photo's top edge), never be covered from above.
  let soft: Box[] = [];
  let bands: Array<[number, number]>;
  if (kind === "rows") {
    const plan = rowsPlan(root, w, h, mobile);
    if (!plan) return null;
    route = plan;
    bands = plan.bands;
    hard = boxes(root.querySelectorAll("[data-map-avoid], [data-map-text], img"), root);
  } else {
    soft = photosOf(root, skip);
    hard = copyOf(root, skip).filter((c) => !soft.some((p) => inside(c, p)));
    route = soft.length && hard.length ? stopsRoute(soft, hard, w, h, mobile) : null;
    const n = Math.max(1, Math.round(h / (mobile ? 560 : 760)));
    bands = Array.from({ length: n }, (_, i): [number, number] => [(i * h) / n, ((i + 1) * h) / n]);
  }

  const samples = route ? samplePoints(route.segs, 12, true) : [];
  const marks: Box[] = route
    ? [
        [route.start[0] - 16, route.start[1] - 16, route.start[0] + 16, route.start[1] + 16],
        [route.end[0] - 28, route.end[1] - 28, route.end[0] + 28, route.end[1] + 28],
      ]
    : [];

  const rnd = random(Math.round(w) * 31 + 7 + seed * 977);
  const scale = mobile ? 1 : 1.35;
  const clear = mobile ? 8 : 14;
  const routeClear = mobile ? 12 : 18;
  const spacing = mobile ? 28 : 64;
  const taken: Box[] = [];
  const items: Placed[] = [];

  const fits = (b: Box) =>
    b[0] > 6 &&
    b[2] < w - 6 &&
    b[1] > 6 &&
    b[3] < h - 6 &&
    !hard.some((o) => overlaps(b, o, clear)) &&
    !soft.some((o) => overlaps([b[0], b[1], b[2], b[1] + (b[3] - b[1]) * 0.55], o, clear / 2)) &&
    !marks.some((o) => overlaps(b, o, 4)) &&
    !taken.some((o) => overlaps(b, o, spacing)) &&
    !samples.some((p) => near(p, b, routeClear));

  bands.forEach(([y0, y1], i) => {
    const theme = THEMES[(i + seed) % THEMES.length];
    for (const tier of TIERS) {
      const list = theme[tier.key];
      const max = tier.max[mobile ? 0 : 1];
      let n = 0;
      for (let k = 0; k < tier.tries && n < max; k++) {
        const glyph = GLYPHS[list[Math.floor(rnd() * list.length)]];
        const s = scale * (tier.size[0] + rnd() * (tier.size[1] - tier.size[0]));
        const flip = rnd() < 0.5;
        const x = rnd() * w;
        const y = y0 + rnd() * (y1 - y0);
        const [gx0, gy0, gx1, gy1] = glyph.box;
        const b: Box = flip
          ? [x - gx1 * s, y + gy0 * s, x - gx0 * s, y + gy1 * s]
          : [x + gx0 * s, y + gy0 * s, x + gx1 * s, y + gy1 * s];
        if (!fits(b)) continue;
        taken.push(b);
        items.push({ id: items.length, glyph, x: round(x), y: round(y), s, flip });
        n++;
      }
    }
  });
  // Back to front, so the filled outlines overlap like a drawing.
  items.sort((a, b) => a.y - b.y);

  return {
    w,
    h,
    mobile,
    route: route && { d: pathOf(route.segs), start: route.start, end: route.end },
    items,
  };
}

/**
 * A light hand-drawn map behind a section: a few trees, little houses and
 * mountains spread over the free ground, and a dashed route (the Explore
 * chapter's trail) from a trailhead ring to an X. See MapRoute for how the
 * route runs; `seed` gives each section its own map.
 *
 * Fills the section (absolutely positioned, behind its content: the section
 * needs `relative isolate`, this `absolute inset-0 -z-10`). Re-planned
 * whenever the section changes size. While scrolling, the glyphs pop up as
 * they come into view and the route draws itself along; with reduced motion
 * it is all simply there.
 */
export function MapBackdrop({ className, route = "rows", seed = 0 }: { className?: string; route?: MapRoute; seed?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const reveal = useRef<SVGPathElement>(null);
  const cross = useRef<SVGGElement>(null);
  const [map, setMap] = useState<Layout | null>(null);
  const maskId = `map-route-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const own = box.current;
    const root = own?.parentElement;
    if (!own || !root) return;
    let frame = 0;
    let last = "";
    const plan = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Re-plan only when the section, its copy or its photos actually moved.
        const key = [root.offsetWidth, root.offsetHeight]
          .concat(boxes(root.querySelectorAll("[data-map-text], img, [data-map-stop]"), root).flat())
          .map(Math.round)
          .join(",");
        if (key === last) return;
        last = key;
        setMap(planMap(root, own, route, seed));
      });
    };
    plan();
    const ro = new ResizeObserver(plan);
    ro.observe(root);
    document.fonts?.ready.then(plan);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [route, seed]);

  useGSAP(
    () => {
      if (!map) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const pops = gsap.utils.toArray<SVGGElement>("[data-pop]", svg.current);
        gsap.set(pops, { scale: 0, transformOrigin: "50% 100%" });
        ScrollTrigger.batch(pops, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { scale: 1, duration: 0.7, ease: "back.out(1.8)", stagger: 0.05, overwrite: true }),
        });
        if (!map.route) return;
        gsap.fromTo(
          reveal.current,
          { strokeDasharray: "1 1.01", strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: svg.current, start: "top 60%", end: "bottom 75%", scrub: 0.6 },
          },
        );
        gsap.from(cross.current, {
          scale: 0,
          rotate: -45,
          transformOrigin: "50% 50%",
          duration: 0.9,
          ease: "back.out(2)",
          scrollTrigger: { trigger: cross.current, start: "top 80%", toggleActions: "play none none none" },
        });
      });
      return () => mm.revert();
    },
    { scope: box, dependencies: [map], revertOnUpdate: true },
  );

  const sw = map?.mobile ? 1.4 : 1.7;
  const arm = map?.mobile ? 10 : 12;
  const r = map?.route;

  return (
    <div ref={box} aria-hidden className={cn("pointer-events-none overflow-hidden", className)}>
      {map && (
        <svg
          ref={svg}
          width={map.w}
          height={map.h}
          viewBox={`0 0 ${map.w} ${map.h}`}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute inset-0"
          style={{ stroke: LINE_COLOR }}
        >
          {r && (
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse" x={-20} y={-20} width={map.w + 40} height={map.h + 40}>
                {/* A solid copy of the route, drawn in on scroll, uncovers the dashes. */}
                <path ref={reveal} d={r.d} pathLength={1} stroke="white" strokeWidth={14} />
              </mask>
            </defs>
          )}

          {map.items.map(({ id, glyph, x, y, s, flip }) => (
            <g key={id} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
              <g data-pop>
                {glyph.parts.map((p, j) => (
                  <path
                    key={j}
                    d={p.d}
                    transform={p.x || p.y || p.s ? `translate(${p.x ?? 0} ${p.y ?? 0}) scale(${p.s ?? 1})` : undefined}
                    style={{ fill: p.open ? "none" : GROUND }}
                    strokeWidth={round((sw / (s * (p.s ?? 1))) * 100) / 100}
                  />
                ))}
              </g>
            </g>
          ))}

          {/* The route: a trailhead ring, the dashes, the X */}
          {r && (
            <g style={{ stroke: TRAIL_COLOR }}>
              <circle cx={r.start[0]} cy={r.start[1]} r={5} strokeWidth={2} style={{ fill: GROUND }} />
              <path
                d={r.d}
                mask={`url(#${maskId})`}
                strokeWidth={map.mobile ? 2 : 2.5}
                strokeDasharray={map.mobile ? "7 9" : "9 11"}
              />
              <g ref={cross} strokeWidth={3.5}>
                <path d={`M ${r.end[0] - arm} ${r.end[1] - arm} L ${r.end[0] + arm} ${r.end[1] + arm}`} />
                <path d={`M ${r.end[0] + arm} ${r.end[1] - arm} L ${r.end[0] - arm} ${r.end[1] + arm}`} />
              </g>
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
