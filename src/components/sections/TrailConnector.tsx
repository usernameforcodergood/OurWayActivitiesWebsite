"use client";

import { useEffect, useId, useRef, useState } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Dark green from the palette: the brand deep teal (moss) lifted a little
 * towards the section's muted text, so it reads on the dark lagoon surface and
 * turns into a deep teal-green on light surfaces (both are role tokens, so it
 * follows the light/dark palette and data-surface automatically).
 */
const TRAIL_COLOR = "color-mix(in oklab, var(--color-moss) 65%, var(--color-fog))";

/**
 * A stretch of dashed trail between two blocks of the "Explore" chapter: its
 * own block with its own height, holding nothing but the path. Each stretch
 * leaves the top edge at `from` and reaches the bottom edge at `to` (fractions
 * of the width), so when the next stretch starts where this one ended, the
 * route reads as one continuous trail down the page.
 *
 * The path is built in real pixels from the block's measured size (not a
 * stretched viewBox), so the dashes keep their length and the curves keep
 * their shape on every screen. Both ends run vertically, so the stretches
 * line up with each other without a kink. While scrolling through, the trail draws
 * itself in; with reduced motion it is simply there.
 */
export function TrailConnector({
  from,
  to,
  className,
}: {
  /** Where the trail enters at the top, phones/tablets then lg+ (0 = left, 1 = right). */
  from: [number, number];
  /** Where it leaves at the bottom, phones/tablets then lg+. */
  to: [number, number];
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const reveal = useRef<SVGPathElement>(null);
  const [size, setSize] = useState<{ w: number; h: number; lg: boolean } | null>(null);
  const maskId = `trail-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const lgQuery = window.matchMedia("(min-width: 1024px)");
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      const next = { w: Math.round(width), h: Math.round(height), lg: lgQuery.matches };
      setSize((s) => (s && s.w === next.w && s.h === next.h && s.lg === next.lg ? s : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const d = size ? trailPath(size.w, size.h, from[size.lg ? 1 : 0], to[size.lg ? 1 : 0]) : null;

  useGSAP(
    () => {
      const path = reveal.current;
      if (!path || !d) return;
      const len = path.getTotalLength();
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: box.current, start: "top 90%", end: "bottom 65%", scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: box, dependencies: [d] },
  );

  return (
    <div ref={box} aria-hidden className={cn("pointer-events-none relative", className)}>
      {size && d && (
        <svg
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          fill="none"
          className="absolute inset-0 overflow-visible"
        >
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x={-20} y={-20} width={size.w + 40} height={size.h + 40}>
              {/* A solid copy of the route, drawn in on scroll, uncovers the dashes. */}
              <path ref={reveal} d={d} stroke="white" strokeWidth={12} strokeLinecap="round" />
            </mask>
          </defs>
          <path
            d={d}
            mask={`url(#${maskId})`}
            style={{ stroke: TRAIL_COLOR }}
            strokeWidth={size.lg ? 2.5 : 2}
            strokeLinecap="round"
            strokeDasharray={size.lg ? "9 11" : "7 9"}
          />
        </svg>
      )}
    </div>
  );
}

/**
 * The route: two cubic Béziers joined smoothly (shared tangent) at a waypoint
 * set a little off the middle, so the two bends differ like a real path
 * around a slope rather than a mirrored S. It leaves and arrives straight
 * down, so it lines up with the stretch before and after it, and keeps clear
 * of the blocks above and below by `pad`.
 */
function trailPath(w: number, h: number, fromX: number, toX: number) {
  const pad = Math.round(Math.min(48, h * 0.16));
  const top = pad;
  const H = h - 2 * pad;
  const x0 = w * fromX;
  const x1 = w * toX;
  const dx = x1 - x0;
  const mx = x0 + dx * 0.56;
  const my = top + H * 0.47;
  const tx = dx * 0.28;
  const ty = H * 0.2;
  const r = (n: number) => Math.round(n * 10) / 10;
  return [
    `M ${r(x0)} ${r(top)}`,
    `C ${r(x0)} ${r(top + H * 0.36)}, ${r(mx - tx)} ${r(my - ty)}, ${r(mx)} ${r(my)}`,
    `C ${r(mx + tx)} ${r(my + ty)}, ${r(x1)} ${r(top + H * 0.62)}, ${r(x1)} ${r(top + H)}`,
  ].join(" ");
}
