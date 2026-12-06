"use client";

import Image from "next/image";
import { useEffect, useReducer, useRef, useState, type CSSProperties, type RefObject } from "react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { media, type MediaKey } from "@/content/media";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useExperienceChoice } from "@/components/layout/ExperienceChoice";
import { isClientNavigation } from "@/components/layout/SmoothScroll";

type Props = { locale: Locale; t: Dictionary["home"]["hero"] };

/**
 * The hero photographs, in the order they rotate. `focus` is the object-position
 * (and the point the slow drift zooms towards), chosen so the subject survives
 * both the wide desktop crop and the tall phone crop.
 *
 * The title's first line is always snow white. Its italic second line moves
 * between the palette's two accents, glacier blue (the default) and alpenglow,
 * changing a few times per loop rather than on every photo. `shade` fades in
 * a soft ink glow behind the title (and around its letters) where the photo
 * is bright behind the text. Colour and shade follow the crossfade.
 */
const ALPENGLOW = "var(--color-logo-mint)";
type Slide = { key: MediaKey; focus: string; accent?: string; shade?: number };
const SLIDES: Slide[] = [
  // Mountain-peak photos alternate with the others (route, culture, people), and the
  // two "person on a refuge terrace" shots are kept apart.
  { key: "heroWalker", focus: "50% 40%" },
  { key: "owOlympusSunset", focus: "42% 50%" },
  { key: "owStoneBridge", focus: "50% 62%" },
  { key: "owOlympusCloud", focus: "40% 60%", accent: ALPENGLOW },
  { key: "owVikos", focus: "50% 45%", accent: ALPENGLOW },
  { key: "owDrakolimni", focus: "64% 60%", accent: ALPENGLOW, shade: 1 },
  // Anchored to the bottom so his head sits above the title's second line on wide screens.
  { key: "owRefugeTerrace", focus: "70% 100%" },
  { key: "owSnowRange", focus: "50% 55%" },
];

/**
 * Each photograph holds for 7 s (a 2 s crossfade in, then 5 s fully clear),
 * so the whole set of 8 takes about a minute: long enough to take each place in.
 * The drift (globals.css .hero-drift) lasts hold + fade, covering the time a
 * photo is on screen including its fade out under the next one.
 */
const HOLD_MS = 7000;
const FADE_MS = 2000;

type SlideState = {
  /** Photo on top. */
  index: number;
  /** Photo fading out underneath it. */
  prev: number | null;
  /** How many photos are in the DOM (each is fetched once, one ahead of time). */
  mounted: number;
  /** Bitmask of photos that have finished loading. */
  ready: number;
  /** The hold time is over: move on as soon as the next photo has loaded. */
  due: boolean;
};
type SlideAction = { type: "start" } | { type: "tick" } | { type: "loaded"; i: number };

function advance(s: SlideState): SlideState {
  const next = (s.index + 1) % SLIDES.length;
  if (!s.due || !(s.ready & (1 << next))) return s;
  return { ...s, index: next, prev: s.index, due: false, mounted: Math.min(SLIDES.length, Math.max(s.mounted, next + 2)) };
}

function slideReducer(s: SlideState, a: SlideAction): SlideState {
  switch (a.type) {
    case "start":
      return { ...s, mounted: Math.max(s.mounted, 2) };
    case "tick":
      return advance({ ...s, due: true });
    case "loaded":
      return advance({ ...s, ready: s.ready | (1 << a.i) });
  }
}

/**
 * Rotates the hero photographs with a slow crossfade. Only the first photo
 * loads with the page (it is the LCP); the rest are fetched one at a time,
 * after the page has finished loading, a photo ahead of when they are shown.
 * Pauses while the hero is off screen or the tab is hidden; reduced motion
 * and Save-Data keep the first photo only.
 */
function useHeroSlides(root: RefObject<HTMLElement | null>) {
  const [state, dispatch] = useReducer(slideReducer, { index: 0, prev: null, mounted: 1, ready: 1, due: false });
  const [paused, setPaused] = useState(false);
  const started = state.mounted > 1;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia(MQ.reduced);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced.matches || saveData) return;

    // Let the page (fonts, first photo, section images) load before the next photos compete for bandwidth.
    const start = () => dispatch({ type: "start" });
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    const cap = window.setTimeout(start, 4000);

    let onScreen = true;
    const update = () => setPaused(!onScreen || document.hidden || reduced.matches);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => {
      window.clearTimeout(cap);
      window.removeEventListener("load", start);
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", update);
    };
  }, [root]);

  useEffect(() => {
    if (!started || paused || state.due) return;
    const id = window.setTimeout(() => dispatch({ type: "tick" }), HOLD_MS);
    return () => window.clearTimeout(id);
  }, [started, paused, state.due, state.index]);

  return { ...state, onLoaded: (i: number) => dispatch({ type: "loaded", i }) };
}

/**
 * The full cinematic intro plays only when Home is the first page loaded.
 * Arriving through the menu or logo uses a short reveal instead: replaying the
 * dark fade-in and slow text rise every time made Home look like it was still
 * loading.
 */

/**
 * Cinematic opening: the photograph settles from a slow zoom while the
 * headline rises line by line out of masks. Scrolling away drifts the image
 * (parallax), dims it and lifts the copy, handing over to the next section.
 */
export function Hero({ locale, t }: Props) {
  const root = useRef<HTMLElement>(null);
  const slides = useHeroSlides(root);
  const current = SLIDES[slides.index];
  // "Start your experience" opens the same choice as the header's "Inquire".
  const choice = useExperienceChoice();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const title = q("[data-hero-title]")[0];
        let split: SplitText | null = null;

        const quick = isClientNavigation();
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        if (quick) {
          gsap.set(q("[data-hero-shade]"), { opacity: 0 });
          intro.fromTo(q("[data-hero-media]"), { scale: 1.06 }, { scale: 1, duration: 1.4, ease: "power3.out" }, 0);
        } else {
          intro
            .fromTo(q("[data-hero-media]"), { scale: 1.18 }, { scale: 1, duration: 2.6, ease: "power3.out" }, 0)
            .fromTo(q("[data-hero-shade]"), { opacity: 1 }, { opacity: 0, duration: 1.6, ease: "power2.out" }, 0);
        }

        const reveal = () => {
          if (!title) return;
          split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
          gsap.set(q("[data-anim=hide]"), { visibility: "visible" });
          if (quick) {
            intro
              .from(split.lines, { yPercent: 115, duration: 0.8, stagger: 0.06 }, 0.05)
              .from(q("[data-hero-fade]"), { y: 16, opacity: 0, duration: 0.6, stagger: 0.05 }, 0.2)
              .from(q("[data-hero-cue]"), { opacity: 0, duration: 0.6 }, 0.4);
          } else {
            intro
              .from(split.lines, { yPercent: 115, duration: 1.5, stagger: 0.12 }, 0.35)
              .from(q("[data-hero-fade]"), { y: 28, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.85)
              .from(q("[data-hero-cue]"), { opacity: 0, duration: 1 }, 1.4);
          }
        };
        // Fonts are already loaded after the first visit: reveal in the same frame.
        if (quick && document.fonts.status === "loaded") reveal();
        else document.fonts.ready.then(reveal);

        // Scroll-out choreography (scrubbed to the scrollbar).
        const out = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        out
          .to(q("[data-hero-parallax]"), { yPercent: 18, ease: "none" }, 0)
          .to(q("[data-hero-content]"), { yPercent: -28, opacity: 0, ease: "none" }, 0)
          .to(q("[data-hero-dim]"), { opacity: 0.75, ease: "none" }, 0);

        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-tone="cinematic"
      data-hero
      className="relative h-[100svh] min-h-[38rem] overflow-hidden bg-ink"
      aria-labelledby="hero-title"
      data-hero-glow={current.shade ? "" : undefined}
      style={{ "--hero-accent": current.accent ?? "var(--color-turquoise)" } as CSSProperties}
    >
      <div data-hero-parallax className="absolute inset-0 will-change-transform">
        <div data-hero-media className="grain absolute inset-0">
          {SLIDES.slice(0, slides.mounted).map(({ key, focus }, i) => {
            const image = media[key];
            const active = i === slides.index;
            const leaving = i === slides.prev;
            // The incoming photo fades in on top while the outgoing one stays opaque
            // underneath (no dip to black); it is hidden once it is fully covered.
            return (
              <div
                key={key}
                aria-hidden={!active}
                className={cn(
                  "absolute inset-0",
                  active ? "z-[2] opacity-100 transition-opacity ease-in-out" : leaving ? "z-[1] opacity-100" : "z-0 opacity-0",
                )}
                style={active ? { transitionDuration: `${FADE_MS}ms` } : undefined}
              >
                <div className={cn("absolute inset-0", (active || leaving) && "hero-drift")} style={{ transformOrigin: focus }}>
                  <Image
                    src={image.src}
                    alt={image.alt[locale]}
                    fill
                    priority={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    loading={i === 0 ? undefined : "eager"}
                    sizes="100vw"
                    onLoad={i === 0 ? undefined : () => slides.onLoaded(i)}
                    className="object-cover"
                    style={{ objectPosition: focus }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Legibility gradients */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/10 to-ink/85" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/55 to-transparent md:via-transparent" />
      <div
        aria-hidden
        className="hero-text-shade absolute inset-0 transition-opacity ease-in-out"
        style={{ opacity: current.shade ?? 0, transitionDuration: `${FADE_MS}ms` }}
      />
      <div aria-hidden data-hero-dim className="absolute inset-0 bg-ink opacity-0" />
      <div aria-hidden data-hero-shade className="absolute inset-0 bg-ink opacity-0 [.js-motion_&]:opacity-100" />

      <div
        data-hero-content
        className="container-x relative flex h-full flex-col justify-end pb-[max(4.5rem,11svh)] pt-[var(--header-h)] md:pb-[max(7rem,15svh)]"
      >
        <p data-hero-fade data-anim="hide" className="text-eyebrow mb-6 text-bone/80">
          {t.eyebrow}
        </p>
        <h1
          id="hero-title"
          data-hero-title
          data-anim="hide"
          className="hero-title-glow text-[clamp(2.75rem,min(8.4vw,13svh),9.5rem)] leading-[0.95] tracking-[-0.03em] text-bone"
        >
          {t.titleLines.map((line, i) => (
            <span
              key={i}
              className={i === 1 ? "block italic text-(color:--hero-accent) transition-colors duration-[2000ms] ease-in-out" : "block"}
            >
              {line}
            </span>
          ))}
        </h1>
        <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12 md:items-end">
          <p data-hero-fade data-anim="hide" className="text-lead max-w-xl text-bone/85 md:col-span-6">
            {t.lead}
          </p>
          <div data-hero-fade data-anim="hide" className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <Button type="button" aria-haspopup="dialog" onClick={choice.open}>
              {t.ctaPrimary}
            </Button>
            <ButtonLink href="#philosophy" variant="outline" icon={false}>
              {t.ctaSecondary}
            </ButtonLink>
          </div>
        </div>
      </div>

      <a
        href="#philosophy"
        data-hero-cue
        data-anim="hide"
        className="absolute bottom-7 left-[var(--gutter)] hidden min-h-11 items-center gap-4 text-bone/70 transition-colors hover:text-bone md:flex"
      >
        <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-bone/20">
          <span className="absolute inset-0 bg-bone [animation:scroll-cue_2.2s_var(--ease-in-out-quart)_infinite]" />
        </span>
        <span className="text-eyebrow">{t.scroll}</span>
      </a>
    </section>
  );
}
