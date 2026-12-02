"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath, routes } from "@/i18n/routes";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { getLenis } from "./SmoothScroll";
import { Wordmark } from "@/components/ui/Wordmark";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useExperienceChoice } from "./ExperienceChoice";
import { cn, pad } from "@/lib/utils";

type NavKey = "home" | "activities" | "tailorMade" | "gallery" | "contact";
/**
 * Main navigation, in order — the same on desktop and in the mobile menu.
 * News is not listed here; its page stays (footer link). The philosophy lives
 * on the homepage (#philosophy).
 */
const NAV_ITEMS: NavKey[] = ["home", "activities", "tailorMade", "gallery", "contact"];

/** The menu's own wording for Tailor-Made; the footer keeps `nav.tailorMade`. */
const navLabel = (t: Dictionary["nav"], key: NavKey) => (key === "tailorMade" ? t.createOwn : t[key]);

const ease = [0.16, 1, 0.3, 1] as const;

export function Navbar({ locale, t }: { locale: Locale; t: Dictionary["nav"] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const choice = useExperienceChoice();

  // One passive, rAF-throttled scroll listener: solid background once the
  // hero is left behind, hide while scrolling down, reveal when scrolling up.
  useEffect(() => {
    let lastY = window.scrollY;
    // Distance travelled in the current direction; flips only after a real move,
    // so small wheel jitters don't toggle the header back and forth.
    let travel = 0;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      // The backdrop follows the scroll position itself (0 → 1 over the first
      // ~140px), so there is no moment where it switches on — it just fills in.
      const p = Math.min(Math.max((y - 8) / 140, 0), 1);
      backdrop.current?.style.setProperty("opacity", String(p));
      // Palette flip (light mode text colours) at the midpoint, with hysteresis.
      setScrolled((s) => (s ? p > 0.4 : p > 0.6));
      if (delta !== 0) travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      if (y < 480 || travel < -12) setHidden(false);
      else if (travel > 24) setHidden(true);
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  // Menu link to another page: keep the menu covering the screen until the
  // new page has rendered, then wipe it away. Closing at tap time revealed the
  // old page for the duration of the request, which read as a loading glitch.
  const [leaving, setLeaving] = useState(false);
  const navigateFromMenu = (href: string) => {
    if (href === pathname) {
      close();
      return;
    }
    setLeaving(true);
  };
  // Close on any route change (menu links, logo, language switch, back button).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setLeaving(false);
  }
  // Safety net: never leave the menu stuck if a navigation fails.
  useEffect(() => {
    if (!leaving) return;
    const id = window.setTimeout(() => {
      setLeaving(false);
      setOpen(false);
    }, 6000);
    return () => window.clearTimeout(id);
  }, [leaving]);

  // Menu side-effects: lock scroll, Escape to close, focus trap, focus return.
  // A layout effect so the scroll lock is released in the same commit that
  // renders the next page, before SmoothScroll resets it to the top (a locked
  // `overflow: clip` root ignores programmatic scrolling).
  useLayoutEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const trigger = menuButton.current;
    const focusables = () =>
      Array.from(dialog.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    // preventScroll: the links are still sliding up inside overflow-hidden rows;
    // a plain focus() makes Safari scroll the row and the first item jumps.
    requestAnimationFrame(() => focusables()[0]?.focus({ preventScroll: true }));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  const isActive = (key: NavKey) =>
    key === "home"
      ? pathname === localePath(locale)
      : (pathname?.startsWith(localePath(locale, routes[key])) ?? false);

  return (
    <>
      <header
        data-scrolled={scrolled && !open ? "" : undefined}
        className={cn(
          // Gentle out-quint slide; the backdrop below is driven by scroll position.
          "fixed inset-x-0 top-0 z-50 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div
          ref={backdrop}
          aria-hidden
          style={{ opacity: 0 }}
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 border-b border-bone/10 bg-ink/80 backdrop-blur-md transition-[background-color,border-color] duration-500",
            open && "!opacity-0",
          )}
        />
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link
            href={localePath(locale)}
            aria-label={t.homeLink}
            className="relative z-10 text-[1.7rem] leading-none text-bone"
          >
            <Wordmark useLogo />
          </Link>

          <nav aria-label={t.primary} className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((key) => (
                <li key={key}>
                  <Link
                    href={localePath(locale, routes[key])}
                    aria-current={isActive(key) ? "page" : undefined}
                    className="group relative inline-flex min-h-11 items-center whitespace-nowrap px-2.5 text-sm font-medium xl:px-3.5 text-bone/80 transition-colors hover:text-bone aria-[current=page]:text-bone"
                  >
                    {navLabel(t, key)}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-2.5 bottom-2 h-px xl:inset-x-3.5 origin-left bg-turquoise transition-transform duration-500 ease-out-expo",
                        isActive(key) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                      )}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="relative z-10 flex items-center gap-3 sm:gap-5">
            <LanguageSwitcher
              locale={locale}
              groupLabel={t.languageGroup}
              switchLabel={t.switchLanguage}
              className="text-bone"
            />
            <ThemeToggle toLight={t.themeToLight} toDark={t.themeToDark} />
            <div className="hidden sm:block">
              <Button type="button" aria-haspopup="dialog" onClick={choice.open} className="!min-h-11 !px-5 !py-2.5 !text-sm">
                {t.inquire}
              </Button>
            </div>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.closeMenu : t.openMenu}
              className="inline-flex size-11 items-center justify-center rounded-full border border-bone/25 text-bone transition-colors hover:border-bone xl:hidden"
            >
              <span aria-hidden className="relative block h-3 w-5">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ease-out-expo",
                    open && "translate-y-[6px] rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ease-out-expo",
                    open && "-translate-y-[5px] -rotate-45",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label={t.menu}
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-forest pt-[var(--header-h)] xl:hidden"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.55, ease } }}
            transition={{ duration: 0.8, ease }}
          >
            <nav aria-label={t.primary} className="container-x flex flex-1 flex-col justify-center py-10">
              <ul className="space-y-1">
                {NAV_ITEMS.map((key, i) => (
                  <li key={key} className="overflow-hidden">
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "100%" }}
                      transition={{ duration: 0.8, ease, delay: 0.15 + i * 0.05 }}
                    >
                      <Link
                        href={localePath(locale, routes[key])}
                        onClick={() => navigateFromMenu(localePath(locale, routes[key]))}
                        aria-current={isActive(key) ? "page" : undefined}
                        className="group flex items-baseline gap-4 py-1.5 font-display text-[clamp(2.4rem,9vw,4rem)] leading-[1.05] text-bone/85 transition-colors hover:text-bone aria-[current=page]:text-turquoise"
                      >
                        <span className="font-sans text-xs tabular-nums text-fog">{pad(i + 1)}</span>
                        {navLabel(t, key)}
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="container-x flex flex-wrap items-center justify-between gap-4 border-t border-bone/10 py-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
              exit={{ opacity: 0 }}
            >
              <LanguageSwitcher
                locale={locale}
                groupLabel={t.languageGroup}
                switchLabel={t.switchLanguage}
                className="text-bone"
                // Like the menu links: keep the menu up until the translated page
                // is in place, then wipe it away (closes on the route change).
                onNavigate={() => setLeaving(true)}
              />
              <Button
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  close();
                  choice.open();
                }}
              >
                {t.inquire}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
