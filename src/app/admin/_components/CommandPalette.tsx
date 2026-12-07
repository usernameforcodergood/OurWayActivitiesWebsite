"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, ExternalLink, Hourglass, Plus, Search, Upload, type LucideIcon } from "lucide-react";
import { t } from "../_lib/strings";
import { cn } from "@/lib/utils";
import { NAV_GROUPS } from "./nav";

type Entry = { href: string; label: string; icon: LucideIcon; section: "pages" | "actions"; external?: boolean };

const ENTRIES: Entry[] = [
  ...NAV_GROUPS.flatMap((g) => g.items.map(({ href, label, icon }) => ({ href, label, icon, section: "pages" as const }))),
  { href: "/admin/excursions/new", label: t.dashboard.newExcursion, icon: Plus, section: "actions" },
  { href: "/admin/excursions/new?kind=event", label: t.dashboard.newEvent, icon: CalendarPlus, section: "actions" },
  { href: "/admin/announcements/new", label: t.dashboard.newAnnouncement, icon: Plus, section: "actions" },
  { href: "/admin/journeys/new", label: t.journeys.new, icon: Plus, section: "actions" },
  { href: "/admin/bookings?status=pending", label: t.dashboard.viewPending, icon: Hourglass, section: "actions" },
  { href: "/admin/media", label: t.dashboard.uploadMedia, icon: Upload, section: "actions" },
  { href: "/el", label: t.nav.viewSite, icon: ExternalLink, section: "actions", external: true },
];

/** Accent- and case-insensitive, so "κρατησεις" finds «Κρατήσεις». */
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ς/g, "σ");

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const noop = () => () => {};

/** Ctrl/⌘ K: jump to any admin page or common action. The trigger sits in the top bar. */
export function CommandPalette({ className }: { className?: string }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const mac = useSyncExternalStore(noop, isMac, () => false);

  const results = useMemo(() => {
    const terms = fold(q).split(/\s+/).filter(Boolean);
    return ENTRIES.filter((e) => terms.every((term) => fold(e.label).includes(term)));
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => {
    setOpen(false);
    setQ("");
    setActive(0);
  };

  const go = (e: Entry | undefined) => {
    if (!e) return;
    close();
    if (e.external) window.open(e.href, "_blank", "noopener");
    else router.push(e.href);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  };

  // Keep the highlighted option in view while arrowing through a long list.
  useEffect(() => {
    ref.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(
          "flex h-11 min-w-0 items-center gap-3 rounded-full pl-4 pr-2 text-left text-sm text-bone/65 transition hover:text-bone",
          className,
        )}
      >
        <Search aria-hidden className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{t.palette.placeholder}</span>
        <kbd className="hidden shrink-0 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-sans text-[0.7rem] font-semibold text-bone/80 sm:inline">
          {mac ? "⌘ K" : "Ctrl K"}
        </kbd>
      </button>

      <dialog
        ref={ref}
        onClose={close}
        aria-label={t.palette.open}
        className="glass-panel mx-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] overflow-hidden rounded-3xl p-0 text-ink"
      >
        {open && (
          <>
            <div className="flex items-center gap-3 border-b border-deep-teal/10 px-5">
              <Search aria-hidden className="size-5 shrink-0 text-bark" />
              <input
                type="text"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
                aria-autocomplete="list"
                aria-label={t.palette.open}
                placeholder={t.palette.placeholder}
                className="h-15 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-bark/70"
              />
              <kbd className="rounded-md border border-deep-teal/15 bg-white/60 px-1.5 py-0.5 font-sans text-[0.7rem] font-semibold text-bark">Esc</kbd>
            </div>

            <ul id={listId} role="listbox" aria-label={t.palette.open} className="max-h-[min(26rem,55vh)] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-bark">{t.palette.empty}</li>}
              {results.map((e, i) => {
                const heading = i === 0 || results[i - 1].section !== e.section;
                const Icon = e.icon;
                return (
                  <li key={`${e.section}-${e.href}`} role="presentation">
                    {heading && (
                      <p role="presentation" className="px-3 pb-1 pt-3 text-[0.7rem] font-semibold tracking-[0.12em] text-bark/80">
                        {e.section === "pages" ? t.palette.pages : t.palette.actions}
                      </p>
                    )}
                    <div
                      id={`${listId}-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={i === active}
                      onMouseMove={() => setActive(i)}
                      onClick={() => go(e)}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-medium",
                        i === active ? "bg-white/85 text-ink shadow-sm ring-1 ring-deep-teal/10" : "text-ink/80",
                      )}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-turquoise/25 text-deep-teal">
                        <Icon aria-hidden className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{e.label}</span>
                      {e.external && <ExternalLink aria-hidden className="size-3.5 text-bark" />}
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="border-t border-deep-teal/10 px-5 py-2.5 text-[0.72rem] text-bark">{t.palette.hint}</p>
          </>
        )}
      </dialog>
    </>
  );
}
