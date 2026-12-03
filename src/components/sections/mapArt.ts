/**
 * Drawing kit for the hand-drawn maps behind sections (MapBackdrop) and the
 * dashed trail of the Explore chapter: the colours, route helpers, and the
 * small glyphs the map is made of (trees, little houses, mountains).
 *
 * Glyphs are drawn around 0,0, which is their foot (where they stand on the
 * ground), with a pine about 26 units tall. Closed outlines are filled with
 * the section background, so a glyph in front hides the one behind it.
 */

/**
 * Dark green from the palette: the brand deep teal (moss) lifted a little
 * towards the section's muted text, so it reads on the dark lagoon surface and
 * turns into a deep teal-green on white sections (both are role tokens, so it
 * follows data-surface automatically).
 */
export const TRAIL_COLOR = "color-mix(in oklab, var(--color-moss) 65%, var(--color-fog))";

/**
 * On a white section (color-scheme: light) the trail colour turns a deep
 * teal that would compete with the copy, so map drawings fade it towards the
 * background there. Routes and X marks keep the full trail colour.
 */
const fadeOnLight = (c: string, keep: number) =>
  `light-dark(color-mix(in oklab, ${c} ${keep}%, var(--color-ink)), ${c})`;

export const LINE_COLOR = fadeOnLight(TRAIL_COLOR, 40);
/** Fill of closed outlines: the section background. */
export const GROUND = "var(--color-ink)";

export type Pt = [number, number];
/** A cubic Bézier: start, two controls, end. */
export type Seg = [Pt, Pt, Pt, Pt];

const r = (n: number) => Math.round(n * 10) / 10;

/** A smooth line through the points (Catmull-Rom turned into cubic Béziers). */
export function curveThrough(pts: Pt[]): Seg[] {
  const segs: Seg[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    segs.push([
      p1,
      [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
      p2,
    ]);
  }
  return segs;
}

export function pathOf(segs: Seg[]) {
  if (!segs.length) return "";
  const [s] = segs[0];
  return segs.reduce(
    (d, [, c1, c2, p]) => `${d} C ${r(c1[0])} ${r(c1[1])}, ${r(c2[0])} ${r(c2[1])}, ${r(p[0])} ${r(p[1])}`,
    `M ${r(s[0])} ${r(s[1])}`,
  );
}

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/**
 * Straight runs through the points, with each corner rounded off (radius at
 * most `radius`). For routes that must keep to narrow lanes, where a smooth
 * curve through the points would swing wide at the turns.
 */
export function roundedPath(pts: Pt[], radius: number): Seg[] {
  const line = (a: Pt, b: Pt): Seg => [a, lerp(a, b, 1 / 3), lerp(a, b, 2 / 3), b];
  const segs: Seg[] = [];
  let cur = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    const next = pts[i + 1];
    if (!next) {
      segs.push(line(cur, p));
      break;
    }
    const r = Math.min(radius, dist(cur, p) / 2, dist(p, next) / 2);
    const a = lerp(p, cur, r / (dist(cur, p) || 1));
    const b = lerp(p, next, r / (dist(p, next) || 1));
    if (dist(cur, a) > 0.5) segs.push(line(cur, a));
    segs.push([a, lerp(a, p, 2 / 3), lerp(b, p, 2 / 3), b]);
    cur = b;
  }
  return segs;
}

/** Points along the curve, `perSeg` per segment, or one every `perSeg` pixels when `byLength` (to keep things off the line). */
export function samplePoints(segs: Seg[], perSeg = 24, byLength = false): Pt[] {
  const out: Pt[] = [];
  for (const [a, b, c, d] of segs) {
    const n = byLength ? Math.max(2, Math.ceil((dist(a, b) + dist(b, c) + dist(c, d)) / perSeg)) : perSeg;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      const k0 = u * u * u;
      const k1 = 3 * u * u * t;
      const k2 = 3 * u * t * t;
      const k3 = t * t * t;
      out.push([k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1]]);
    }
  }
  return out;
}

/* ---------------------------------------------------------------------------
 * Outlines
 * ------------------------------------------------------------------------- */

const PINE = "M 0 -26 L -8 -13 L -4 -13 L -11 0 L 11 0 L 4 -13 L 8 -13 Z M 0 0 V 6";
const TALL_PINE =
  "M 0 -34 L -7 -23 L -4 -23 L -10 -12 L -6 -12 L -12 0 L 12 0 L 6 -12 L 10 -12 L 4 -23 L 7 -23 Z M 0 0 V 6";
/** A flat-roofed village house. */
const HOUSE = "M -11 0 V -13 H 11 V 0 Z M -13 -13 H 13 M -3 0 V -7 H 3 V 0 M 5 -10 H 8 V -7 H 5 Z";
/** A cottage with a pitched roof; its chimney is drawn first, so the roof hides its foot. */
const CHIMNEY = "M 5 -13 V -21 H 8 V -13 Z";
const COTTAGE = "M -11 0 V -12 L 0 -22 L 11 -12 V 0 Z M -3 0 V -7 H 3 V 0 M 4 -10 H 7 V -7 H 4 Z";

/* ---------------------------------------------------------------------------
 * Glyphs: one or more outlines, and the box they take up (x0, y0, x1, y1)
 * ------------------------------------------------------------------------- */

export type GlyphPart = { d: string; x?: number; y?: number; s?: number; open?: boolean };
export type Glyph = { parts: GlyphPart[]; box: [number, number, number, number] };

const one = (d: string, box: Glyph["box"]): Glyph => ({ parts: [{ d }], box });
const cottage = (x: number, y: number, s = 1): GlyphPart[] => [
  { d: CHIMNEY, x, y, s },
  { d: COTTAGE, x, y, s },
];

export const GLYPHS = {
  pine: one(PINE, [-11, -26, 11, 6]),
  tallPine: one(TALL_PINE, [-12, -34, 12, 6]),
  /** A clump of five pines. */
  forest: {
    parts: [
      { d: TALL_PINE, x: -4, y: -6 },
      { d: PINE, x: 16, y: -2 },
      { d: PINE, x: -20, y: 0, s: 0.9 },
      { d: PINE, x: -8, y: 8, s: 0.85 },
      { d: PINE, x: 8, y: 10, s: 0.8 },
    ],
    box: [-30, -40, 27, 15],
  },
  /** A row of pines. */
  grove: {
    parts: [
      { d: TALL_PINE, x: -9, y: 0, s: 0.95 },
      { d: PINE, x: -26, y: 2, s: 0.85 },
      { d: PINE, x: 24, y: 1, s: 0.8 },
      { d: PINE, x: 8, y: 3, s: 0.9 },
    ],
    box: [-36, -33, 33, 9],
  },
  mountains: {
    parts: [
      { d: "M -62 0 L -34 -38 L -18 -18 L 4 -58 L 32 -12 L 42 -26 L 62 0 Z" },
      { d: "M -2.6 -46 L 1 -42 L 4.5 -47 L 8 -42 L 11.3 -46 M -34 -38 L -30 -26", open: true },
    ],
    box: [-62, -58, 62, 0],
  },
  peak: {
    parts: [{ d: "M -26 0 L 0 -40 L 26 0 Z" }, { d: "M -7.8 -28 L -3.5 -24 L 0 -29 L 3.5 -24 L 7.8 -28", open: true }],
    box: [-26, -40, 26, 0],
  },
  house: one(HOUSE, [-13, -13, 13, 0]),
  cottage: { parts: cottage(0, 0), box: [-11, -22, 11, 0] },
  /** Two cottages and a house. */
  hamlet: {
    parts: [...cottage(14, 0, 0.85), ...cottage(-16, 2), { d: HOUSE, x: -1, y: 10, s: 0.8 }],
    box: [-27, -20, 24, 10],
  },
  /** A cottage and a house under a tall pine. */
  homestead: {
    parts: [{ d: TALL_PINE, x: 22, y: -2, s: 0.9 }, ...cottage(-10, 0), { d: HOUSE, x: 10, y: 6, s: 0.8 }],
    box: [-21, -33, 33, 6],
  },
} satisfies Record<string, Glyph>;

export type GlyphName = keyof typeof GLYPHS;
