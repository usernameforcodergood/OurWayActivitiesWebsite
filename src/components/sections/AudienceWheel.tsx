"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import { Briefcase, Flag, Heart, TreePine, Users, type LucideIcon } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { TextReveal } from "@/components/animations/TextReveal";
import { cn } from "@/lib/utils";

type Audience = { title: string; body: string };

/* ── Geometry of the desktop wheel, in SVG units (viewBox W × H) ──────────────
   A hub circle sits on the centre of a half ring that opens upwards; the ring
   is cut into one segment per audience, swept left → right through the
   bottom. A dashed trail with one stop per audience runs between them. */
const W = 1200;
const CX = W / 2;
const HUB = 172; // hub radius
const CY = HUB + 12; // centre of hub and ring
const R_OUT = 590;
const R_IN = 268;
const R_TRAIL = 220;
// Radius at which each segment's text block is centred (end / bottom / others).
const R_TEXT_END = 435;
const R_TEXT_BOTTOM = 482;
const R_TEXT = 462;
const H = CY + R_OUT + 12;
const LIFT = 12; // hover: a segment slides this far out from the hub

/** Segment fill + the text colour that reads on it, in the order of the items. */
const SEGMENTS: { icon: LucideIcon; fill: string; on: string }[] = [
  { icon: Users, fill: "var(--color-logo-mint)", on: "var(--color-near-black)" },
  { icon: TreePine, fill: "var(--color-sage)", on: "var(--color-near-black)" },
  { icon: Flag, fill: "var(--color-mint-teal)", on: "var(--color-near-black)" },
  { icon: Briefcase, fill: "var(--color-brand-turquoise)", on: "var(--color-near-black)" },
  { icon: Heart, fill: "var(--color-turquoise-deep)", on: "var(--color-off-white)" },
];

const TRAIL_COLOR = "color-mix(in oklab, var(--color-moss) 65%, var(--color-fog))";

const rad = (deg: number) => (deg * Math.PI) / 180;
const n2 = (v: number) => Math.round(v * 100) / 100;
/** Point at `deg` (0 = right, 90 = straight down) and radius `r` around the hub. */
const at = (deg: number, r: number, cx = CX, cy = CY) => [n2(cx + r * Math.cos(rad(deg))), n2(cy + r * Math.sin(rad(deg)))] as const;

/** The hub as a box in % of the drawing (xl+). */
const HUB_BOX = {
  "--hx": `${n2(((CX - HUB) / W) * 100)}%`,
  "--hy": `${n2(((CY - HUB) / H) * 100)}%`,
  "--hw": `${n2(((2 * HUB) / W) * 100)}%`,
} as CSSProperties;

/** Ring segment between angles a0 > a1 (drawn from left to right through the bottom). */
function sectorPath(a0: number, a1: number) {
  const [x0, y0] = at(a0, R_OUT);
  const [x1, y1] = at(a1, R_OUT);
  const [x2, y2] = at(a1, R_IN);
  const [x3, y3] = at(a0, R_IN);
  return `M${x0} ${y0}A${R_OUT} ${R_OUT} 0 0 0 ${x1} ${y1}L${x2} ${y2}A${R_IN} ${R_IN} 0 0 1 ${x3} ${y3}Z`;
}

/** The dashed trail: a little past both ends of the half ring, finishing in an arrow. */
const TRAIL_FROM = 194;
const TRAIL_TO = -14;
const TRAIL_D = (() => {
  const [x0, y0] = at(TRAIL_FROM, R_TRAIL);
  const [x1, y1] = at(TRAIL_TO, R_TRAIL);
  return `M${x0} ${y0}A${R_TRAIL} ${R_TRAIL} 0 1 0 ${x1} ${y1}`;
})();
const ARROW_D = (() => {
  const [px, py] = at(TRAIL_TO, R_TRAIL);
  // Direction of travel at the end of the trail (angle decreasing).
  const dx = Math.sin(rad(TRAIL_TO));
  const dy = -Math.cos(rad(TRAIL_TO));
  const w1 = [n2(px - 14 * dx - 9 * dy), n2(py - 14 * dy + 9 * dx)];
  const w2 = [n2(px - 14 * dx + 9 * dy), n2(py - 14 * dy - 9 * dx)];
  return `M${w1[0]} ${w1[1]}L${n2(px)} ${n2(py)}L${w2[0]} ${w2[1]}`;
})();

/** Small multicoloured bowl inside the hub: one arc per audience. */
function hubArc(i: number, n: number) {
  const step = 180 / n;
  const a0 = 180 - i * step - 1.5;
  const a1 = 180 - (i + 1) * step + 1.5;
  const [x0, y0] = at(a0, 46, 60, 6);
  const [x1, y1] = at(a1, 46, 60, 6);
  return `M${x0} ${y0}A46 46 0 0 0 ${x1} ${y1}`;
}

/**
 * "An experience for every group": the Tailor-Made audiences fanned around a
 * central promise. Desktop (xl+) draws a half ring with one segment per
 * audience; smaller screens get the hub followed by a stack of cards. Both are
 * the same markup (one heading, one list), positioned differently per size.
 */
export function AudienceWheel({ title, items }: { title: string; items: Audience[] }) {
  const scope = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const maskId = `audience-trail-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const list = items.slice(0, SEGMENTS.length);
  const n = list.length;
  const step = 180 / n;

  const segments = list.map((item, i) => {
    const a0 = 180 - i * step;
    const a1 = a0 - step;
    const mid = a0 - step / 2;
    // Text sits where its segment has the widest box: the two end segments
    // lie on their side, so their text nudges up towards the flat top edge.
    const end = i === 0 ? 1 : i === n - 1 ? -1 : 0;
    const [tx, ty] = end
      ? at(mid + end * 3, R_TEXT_END)
      : at(mid, i === (n - 1) / 2 ? R_TEXT_BOTTOM : R_TEXT);
    const [sx, sy] = at(mid, R_TRAIL);
    return {
      item,
      ...SEGMENTS[i],
      d: sectorPath(a0, a1),
      stop: { x: sx, y: sy },
      lift: { x: n2(LIFT * Math.cos(rad(mid))), y: n2(LIFT * Math.sin(rad(mid))) },
      text: { left: `${n2((tx / W) * 100)}%`, top: `${n2((ty / H) * 100)}%` },
    };
  });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1280px) and (prefers-reduced-motion: no-preference)", () => {
        const reveal = scope.current?.querySelector<SVGPathElement>("[data-trail-reveal]");
        const len = reveal?.getTotalLength() ?? 0;
        const tl = gsap.timeline({
          scrollTrigger: { trigger: scope.current, start: "top 72%", once: true },
        });
        tl.from("[data-hub]", { autoAlpha: 0, scale: 0.82, duration: 1.1 })
          .from("[data-hub-arc]", { autoAlpha: 0, stagger: 0.08, duration: 0.5 }, "-=0.7")
          .fromTo(
            reveal ?? [],
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" },
            "-=0.9",
          )
          .from(
            "[data-sector]",
            { autoAlpha: 0, scale: 0.84, svgOrigin: `${CX} ${CY}`, duration: 1.1, stagger: 0.12 },
            "<0.1",
          )
          .from("[data-stop]", { scale: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.12 }, "<0.25")
          .from(
            "[data-text]",
            { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.12, clearProps: "transform" },
            "<0.15",
          );
      });

      mm.add("(max-width: 1279.98px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hub]", {
          autoAlpha: 0,
          scale: 0.88,
          duration: 1.1,
          scrollTrigger: { trigger: "[data-hub]", start: "top 85%", once: true },
        });
        gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
          gsap.from(card, {
            autoAlpha: 0,
            y: 28,
            duration: 1,
            scrollTrigger: { trigger: card, start: "top 90%", once: true },
          });
        });
      });
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      className="@container relative mx-auto mt-14 max-w-[75rem] md:mt-20 xl:aspect-(--ratio)"
      style={{ "--ratio": `${W} / ${H}` } as CSSProperties}
    >
      {/* Desktop drawing: ring segments, trail and stops (decorative). */}
      <svg
        aria-hidden
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 hidden size-full overflow-visible xl:block"
        onMouseLeave={() => setActive(null)}
      >
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <path data-trail-reveal d={TRAIL_D} fill="none" stroke="white" strokeWidth={14} strokeLinecap="round" />
          </mask>
        </defs>

        {segments.map((s, i) => (
          <g
            key={s.item.title}
            className="transition-transform duration-500 ease-out-expo"
            style={{ transform: active === i ? `translate(${s.lift.x}px, ${s.lift.y}px)` : undefined }}
            onMouseEnter={() => setActive(i)}
          >
            <path
              data-sector
              d={s.d}
              style={{ fill: s.fill, stroke: "var(--color-ink)" }}
              strokeWidth={10}
              strokeLinejoin="round"
            />
          </g>
        ))}

        <g mask={`url(#${maskId})`} fill="none" strokeLinecap="round" style={{ stroke: TRAIL_COLOR }}>
          <path d={TRAIL_D} strokeWidth={2.5} strokeDasharray="9 11" />
          <path d={ARROW_D} strokeWidth={2.5} strokeLinejoin="round" />
        </g>

        {segments.map((s, i) => (
          <circle
            key={s.item.title}
            data-stop
            cx={s.stop.x}
            cy={s.stop.y}
            r={active === i ? 11 : 8}
            className="transition-[r] duration-500 ease-out-expo"
            style={{ fill: s.fill, stroke: "var(--color-ink)" }}
            strokeWidth={4}
          />
        ))}
      </svg>

      {/* The promise at the centre. */}
      <div
        data-hub
        className={cn(
          "relative mx-auto flex aspect-square w-68 flex-col items-center justify-center rounded-full border border-bone/10 bg-forest p-6 text-center shadow-[0_40px_90px_-40px_rgb(0_0_0/0.55)] xs:w-76 xs:p-8",
          "xl:absolute xl:left-(--hx) xl:top-(--hy) xl:m-0 xl:w-(--hw) xl:p-[3cqw]",
        )}
        style={HUB_BOX}
      >
        <TextReveal
          as="h2"
          id="audience-title"
          by="words"
          className="font-display text-balance text-[1.9rem] leading-[1.08] xs:text-[2.15rem] xl:text-[clamp(1.7rem,3.15cqw,2.65rem)]"
        >
          {title}
        </TextReveal>
        <svg aria-hidden viewBox="0 0 120 58" className="mt-4 w-20 overflow-visible xl:mt-[1.4cqw] xl:w-[9cqw]">
          {segments.map((s, i) => (
            <path
              key={s.item.title}
              data-hub-arc
              d={hubArc(i, n)}
              fill="none"
              strokeWidth={9}
              className="transition-opacity duration-500"
              style={{ stroke: s.fill, opacity: active === null || active === i ? 1 : 0.3 }}
            />
          ))}
        </svg>
      </div>

      {/* Mobile/tablet: a short trail from the hub down to the cards. */}
      <span
        aria-hidden
        className="mx-auto block h-12 w-0 border-l-2 border-dashed xl:hidden"
        style={{ borderColor: TRAIL_COLOR }}
      />

      <ul className="grid gap-3 sm:grid-cols-2 xl:pointer-events-none xl:absolute xl:inset-0 xl:block">
        {segments.map((s, i) => {
          const Icon = s.icon;
          return (
            <li
              key={s.item.title}
              data-card
              className={cn(
                "flex gap-5 border-l-[3px] border-(color:--seg) bg-forest p-6 sm:p-7",
                i === n - 1 && n % 2 === 1 && "sm:col-span-2",
                "xl:pointer-events-auto xl:absolute xl:left-(--x) xl:top-(--y) xl:block xl:w-[20cqw] xl:-translate-x-1/2 xl:-translate-y-1/2 xl:border-0 xl:bg-transparent xl:p-0 xl:text-center xl:text-(color:--on-seg)",
              )}
              style={{ "--seg": s.fill, "--on-seg": s.on, "--x": s.text.left, "--y": s.text.top } as CSSProperties}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              <div
                data-text
                className={cn(
                  "contents xl:block xl:transition-transform xl:duration-500 xl:ease-out-expo",
                  active === i && "xl:translate-x-(--dx) xl:translate-y-(--dy)",
                )}
                style={{ "--dx": `${(s.lift.x / W) * 100}cqw`, "--dy": `${(s.lift.y / W) * 100}cqw` } as CSSProperties}
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-(color:--seg) text-(color:--on-seg) xl:mx-auto xl:size-auto xl:bg-transparent">
                  <Icon aria-hidden className="size-6 xl:size-[2.3cqw]" strokeWidth={1.75} />
                </span>
                <div className="xl:mt-[0.9cqw]">
                  <h3 className="font-display text-2xl leading-tight xl:font-sans xl:text-[clamp(1.2rem,1.85cqw,1.45rem)] xl:font-bold xl:leading-[1.15] xl:tracking-[-0.01em]">
                    {s.item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-bone/70 xl:mt-[0.6cqw] xl:text-[clamp(0.95rem,1.33cqw,1.06rem)] xl:font-medium xl:leading-snug xl:text-inherit">
                    {s.item.body}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
