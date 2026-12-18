"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { signOut } from "../_actions/auth";
import { fmt, t } from "../_lib/strings";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { markInternalBrowser } from "@/lib/analytics/client";
import { CommandPalette } from "./CommandPalette";
import { NAV_GROUPS, initials, isActive, type NavCounts } from "./nav";

/**
 * Badge counts: the layout's values first, then a fresh fetch after every
 * navigation and whenever the tab comes back into view (layouts don't re-render
 * on navigation). A router.refresh() brings new layout values, which win.
 */
const NAV_COUNTS_MIN_INTERVAL_MS = 15_000;

function useNavCounts(initial: NavCounts): NavCounts {
  const pathname = usePathname();
  const [counts, setCounts] = useState(initial);
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setCounts(initial);
  }

  const first = useRef(true);
  const lastLoad = useRef(0);
  useEffect(() => {
    const ctrl = new AbortController();
    const load = () => {
      // Quick clicks through the menu share one refresh (each costs an auth
      // check plus four counts). Own changes still show at once: their
      // router.refresh() brings new layout values.
      if (Date.now() - lastLoad.current < NAV_COUNTS_MIN_INTERVAL_MS) return;
      lastLoad.current = Date.now();
      return fetch("/admin/nav-counts", { cache: "no-store", signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: NavCounts | null) => {
          if (d && typeof d.bookings === "number") setCounts(d);
        })
        .catch(() => {});
    };
    if (first.current) {
      first.current = false;
      lastLoad.current = Date.now(); // the layout just delivered fresh counts
    } else load();
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      ctrl.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [pathname]);

  return counts;
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3 rounded-2xl px-2 py-1.5">
      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-white/20">
        {siteConfig.logo.src ? (
          <Image src={siteConfig.logo.src} alt="" width={80} height={80} className="size-full object-contain" />
        ) : (
          <span className="text-sm font-bold text-deep-teal">OW</span>
        )}
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block font-semibold text-bone">
          Our<span className="text-turquoise">Way</span> Admin
        </span>
        <span className="block truncate text-xs text-bone/55">{t.nav.panel}</span>
      </span>
    </Link>
  );
}

function NavLinks({ counts, onNavigate }: { counts: NavCounts; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="space-y-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-1.5 text-[0.66rem] font-semibold tracking-[0.16em] text-bone/45">{group.label}</p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const { href, label, icon: Icon, count } = item;
              const active = isActive(pathname, item);
              const n = count ? counts[count] : 0;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-linear-to-r from-turquoise/40 to-turquoise/15 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] ring-1 ring-white/15"
                        : "text-bone/72 hover:bg-white/8 hover:text-bone",
                    )}
                  >
                    <Icon aria-hidden className="size-4.5 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                    {n > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-alpenglow px-1.5 text-[0.68rem] font-bold tabular-nums text-near-black">
                        <span aria-hidden>{n > 99 ? "99+" : n}</span>
                        <span className="sr-only">{fmt(t.nav.badge, { count: n })}</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Account({ email }: { email: string }) {
  return (
    <div className="space-y-1 border-t border-white/10 pt-3">
      <a
        href="/el"
        target="_blank"
        rel="noopener"
        className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm text-bone/72 transition-colors hover:bg-white/8 hover:text-bone"
      >
        <ExternalLink aria-hidden className="size-4.5" />
        {t.nav.viewSite}
      </a>
      <div className="flex items-center gap-3 rounded-2xl bg-white/6 p-2 ring-1 ring-white/8">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-alpenglow to-turquoise text-xs font-bold text-near-black">
          {initials(email)}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-xs font-semibold text-bone">{t.nav.role}</span>
          <span className="block truncate text-[0.7rem] text-bone/55" title={email}>
            {email}
          </span>
        </span>
        <form action={signOut}>
          <button
            type="submit"
            title={t.nav.logout}
            className="inline-flex size-9 items-center justify-center rounded-full text-bone/70 transition hover:bg-white/10 hover:text-bone"
          >
            <LogOut aria-hidden className="size-4" />
            <span className="sr-only">{t.nav.logout}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({ email, counts: initialCounts, children }: { email: string; counts: NavCounts; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const counts = useNavCounts(initialCounts);

  // Staff browsers are never counted in the website statistics.
  useEffect(() => markInternalBrowser(), []);

  useEffect(() => {
    if (!open) return;
    // Modal menu: focus moves in, Tab stays inside, Escape closes, focus returns to the button.
    const opener = trigger.current;
    panel.current?.querySelector<HTMLElement>("button, a[href]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setOpen(false);
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  const waiting = counts.bookings + counts.privateRequests + counts.messages;

  return (
    <div className="min-h-dvh p-2 sm:p-3 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-3">
      {/* Desktop sidebar: a floating glass column */}
      <aside className="glass-dark sticky top-3 hidden h-[calc(100dvh-1.5rem)] flex-col gap-4 rounded-[1.75rem] p-3 lg:flex">
        <Brand />
        <nav aria-label={t.nav.menu} className="admin-scroll -mx-1 min-h-0 flex-1 overflow-y-auto px-1">
          <NavLinks counts={counts} />
        </nav>
        <Account email={email} />
      </aside>

      <div className="flex min-w-0 flex-col gap-2 sm:gap-3">
        {/* Top bar: menu (mobile), search, view site, account */}
        <header className="sticky top-2 z-30 flex items-center gap-2 max-lg:glass-dark max-lg:rounded-full max-lg:p-1.5 sm:top-3 lg:static">
          <button
            type="button"
            ref={trigger}
            onClick={() => setOpen(true)}
            aria-label={t.nav.menu}
            aria-expanded={open}
            aria-controls="admin-mobile-nav"
            className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-bone hover:bg-white/10 lg:hidden"
          >
            <Menu aria-hidden className="size-5" />
            {waiting > 0 && <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-alpenglow" />}
          </button>
          <CommandPalette className="w-full max-w-md lg:glass-dark" />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <a
              href="/el"
              target="_blank"
              rel="noopener"
              title={t.nav.viewSite}
              className="hidden size-11 items-center justify-center rounded-full text-bone/80 transition hover:bg-white/10 hover:text-bone sm:inline-flex lg:glass-dark"
            >
              <ExternalLink aria-hidden className="size-4.5" />
              <span className="sr-only">{t.nav.viewSite}</span>
            </a>
            <span className="flex h-11 items-center gap-2.5 rounded-full p-1 lg:glass-dark lg:pr-4">
              <span
                className="flex size-9 items-center justify-center rounded-full bg-linear-to-br from-alpenglow to-turquoise text-xs font-bold text-near-black"
                title={email}
              >
                {initials(email)}
              </span>
              <span className="hidden max-w-44 leading-tight lg:block">
                <span className="block text-xs font-semibold text-bone">{t.nav.role}</span>
                <span className="block truncate text-[0.7rem] text-bone/55">{email}</span>
              </span>
            </span>
          </div>
        </header>

        <main id="admin-main" className="glass-panel min-h-[calc(100dvh-5.5rem)] min-w-0 rounded-[1.75rem] px-4 py-6 sm:px-8 sm:py-9">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
          <button type="button" aria-label={t.nav.closeMenu} className="absolute inset-0 bg-near-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div
            ref={panel}
            id="admin-mobile-nav"
            className="glass-dark absolute inset-y-2 left-2 flex w-[min(18rem,calc(100vw-1rem))] flex-col gap-4 rounded-[1.75rem] p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <Brand />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.nav.closeMenu}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-bone hover:bg-white/10"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <nav aria-label={t.nav.menu} className="admin-scroll -mx-1 min-h-0 flex-1 overflow-y-auto px-1">
              <NavLinks counts={counts} onNavigate={() => setOpen(false)} />
            </nav>
            <Account email={email} />
          </div>
        </div>
      )}
    </div>
  );
}
