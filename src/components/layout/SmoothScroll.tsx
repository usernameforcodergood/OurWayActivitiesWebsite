"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { anchorTop, captureAnchor, loadAnchor, saveAnchor, type ScrollAnchor } from "@/lib/scroll-anchor";
import { endLocaleSwitch, restoreRootState, takeLocaleSwitch } from "@/lib/locale-switch";

let lenisInstance: Lenis | null = null;
let firstPathname: string | null = null;
let navigated = false;

/**
 * True once the visitor has moved to another page inside the app (not on the
 * first page load). Set in a layout effect that runs before the new page's own
 * layout effects, so a page can read it while setting up its intro.
 */
export function isClientNavigation(): boolean {
  return navigated;
}

/** Access the active Lenis instance (null when reduced motion is on). */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/** Scroll to a target using Lenis when active, native smooth scroll otherwise. */
export function scrollToTarget(target: string | HTMLElement | number) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset: 0, duration: 1.4 });
    return;
  }
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (typeof el === "number") window.scrollTo({ top: el });
  else el?.scrollIntoView({ behavior: "auto", block: "start" });
}

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in
 * perfect sync. Native scrolling is preserved on touch devices (Lenis only
 * smooths wheel input) and Lenis is disabled entirely for reduced motion.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: true });
    lenisInstance = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);

  // Remember where the visitor is on each page (for reload and back/forward).
  // Restoring is ours alone: the browser's own pixel restore fights Lenis and
  // lands in the wrong place once a page's height has changed.
  useEffect(() => {
    history.scrollRestoration = "manual";
    let timer = 0;
    const save = () => saveAnchor(window.location.pathname, captureAnchor());
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(save, 200);
    };
    const onPop = () => {
      poppedTo = window.location.pathname;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);
    window.addEventListener("popstate", onPop);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", save);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  // New page: set its scroll position *before* it is painted (a passive effect
  // let Safari show the new page at the old scroll position for a frame or
  // two), then re-measure all triggers. Normally that is the top; a language
  // switch, reload or back/forward returns to the same place in the content.
  // Links with a #hash are left to the router.
  useLayoutEffect(() => {
    if (firstPathname === null) firstPathname = pathname;
    else if (pathname !== firstPathname) navigated = true;
    restoreRootState(); // a language switch re-mounts the root layout
    // Decided once per arrival, so a Strict Mode re-run reuses it.
    if (arrival?.path !== pathname) arrival = { path: pathname, anchor: arrivalAnchor(pathname) };
    const { anchor } = arrival;

    if (anchor) jumpTo(anchorTop(anchor));
    else if (!window.location.hash) jumpTo(0);

    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      // Pinned sections only now have their full scroll length: settle again.
      if (anchor) jumpTo(anchorTop(anchor));
      endLocaleSwitch();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}

let poppedTo: string | null = null;
let arrival: { path: string; anchor: ScrollAnchor | null } | null = null;

function arrivalAnchor(path: string): ScrollAnchor | null {
  const switched = takeLocaleSwitch(path);
  if (switched) return switched;
  const popped = poppedTo === path;
  poppedTo = null;
  // First page of this document: restore only on reload / history traversal.
  const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const restored = arrival === null && (entry?.type === "reload" || entry?.type === "back_forward");
  return popped || restored ? loadAnchor(path) : null;
}

function jumpTo(y: number) {
  window.scrollTo(0, y);
  lenisInstance?.scrollTo(y, { immediate: true, force: true });
}
