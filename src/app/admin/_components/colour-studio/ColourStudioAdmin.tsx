"use client";

/**
 * Colour Studio (TEMPORARY) — admin page for comparing palettes, laid out like
 * a phone's colour-palette picker: three mock OurWay screens rendered in the
 * selected palette, a picker of striped palette pills, and an Apply action
 * that opens the real site in that palette (this browser only).
 *
 * Each screen sets the palette's role variables on its own element
 * (roleVars), so nothing outside the preview changes.
 */
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, Eye, ExternalLink, LayoutGrid, Monitor, RotateCcw, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { Browser, DesktopExperiences, DesktopHome, DesktopLight } from "./DesktopScreens";
import { STUDIO_STORAGE_KEY, roleVars, studioPalettes, type PreviewMode, type StudioPalette } from "@/components/dev/colour-studio/palettes";

const GROUP_LABELS: Record<string, string> = {
  "Logo-based": "Από το λογότυπο",
  "More directions": "Περισσότερες κατευθύνσεις",
  "Earlier exploration": "Προηγούμενες δοκιμές",
};

/** Hero photos to judge each palette against (like previewing on different wallpapers). */
const PHOTOS = [
  { src: "/images/ourway/coast-trail.jpg", label: "Ακτή" },
  { src: "/images/ourway/cairn-clouds.jpg", label: "Σύννεφα" },
  { src: "/images/ourway/fog-forest.jpg", label: "Ομίχλη" },
  { src: "/images/ourway/summit-flag.jpg", label: "Κορυφή" },
];

const vars = (p: StudioPalette, mode: PreviewMode) => roleVars(p.tokens, mode) as React.CSSProperties;

/* ── Mock screens ───────────────────────────────────────────────────────── */

function Phone({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <figure className="flex shrink-0 flex-col items-center gap-2.5">
      <div className="relative aspect-[9/19] w-[12.5rem] rounded-[1.9rem] bg-neutral-900 p-[5px] shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55)] sm:w-[13.5rem]">
        <div className="relative h-full overflow-hidden rounded-[1.6rem]">
          {children}
          <span aria-hidden className="absolute left-1/2 top-1.5 z-20 size-2.5 -translate-x-1/2 rounded-full bg-neutral-900" />
        </div>
      </div>
      {label && <figcaption className="text-xs font-medium text-bark">{label}</figcaption>}
    </figure>
  );
}

function Logo() {
  return (
    <span className="relative block size-7 overflow-hidden rounded-full bg-white">
      <Image src={siteConfig.logo.src} alt="" fill sizes="56px" className="object-contain" />
    </span>
  );
}

function TopBar({ cta = true }: { cta?: boolean }) {
  return (
    <div className="flex items-center justify-between px-3 pt-5">
      <Logo />
      <div className="flex items-center gap-1.5">
        <span className="text-[0.5rem] font-semibold tracking-wider text-bone/80">GR / EN</span>
        {cta && <span className="rounded-full bg-cta px-2 py-1 text-[0.5rem] font-semibold text-on-cta">Ενδιαφέρομαι</span>}
      </div>
    </div>
  );
}

/** Screen 1: homepage hero over a photo, then the philosophy section (dark mode). */
function HomeScreen({ p, photo }: { p: StudioPalette; photo: string }) {
  return (
    <div style={vars(p, "dark")} className="flex h-full flex-col bg-ink text-bone">
      <div className="relative h-[60%] shrink-0">
        <Image src={photo} alt="" fill sizes="220px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink from-10% via-ink/70 via-45% to-ink/10" />
        <div className="absolute inset-x-0 top-0"><TopBar /></div>
        <div className="absolute inset-x-0 bottom-0 px-3 pb-3">
          <p className="text-[0.45rem] font-semibold uppercase tracking-[0.2em] text-bone/80">Φύση · Πολιτισμός</p>
          <p className="mt-1 font-display text-[1.35rem] leading-[1]">Βγες έξω.</p>
          <p className="font-display text-[1.35rem] italic leading-[1] text-turquoise">Βρες τον δρόμο σου.</p>
          <div className="mt-2.5 flex gap-1.5">
            <span className="rounded-full bg-cta px-2.5 py-1.5 text-[0.5rem] font-semibold text-on-cta">Ξεκίνα την εμπειρία ↗</span>
            <span className="rounded-full border border-bone/40 px-2.5 py-1.5 text-[0.5rem] font-semibold">Η φιλοσοφία μας</span>
          </div>
        </div>
      </div>
      <div className="flex-1 px-3 pt-3">
        <p className="text-[0.45rem] font-semibold uppercase tracking-[0.2em] text-mint">(01) Φιλοσοφία</p>
        <p className="mt-1.5 font-display text-[0.8rem] leading-snug">Μπορείς να επισκεφθείς έναν τόπο. Ή μπορείς να τον ζήσεις.</p>
        <p className="mt-1.5 text-[0.5rem] leading-relaxed text-fog">Μονοπάτια, τραπέζια, ιστορίες — με τους ανθρώπους του τόπου.</p>
        <p className="mt-2 text-[0.5rem] font-semibold text-turquoise">Διάβασε τη φιλοσοφία μας ↗</p>
      </div>
    </div>
  );
}

/** Screen 2: experience cards on the secondary surface, then the brand-panel footer (dark mode). */
function ExperiencesScreen({ p }: { p: StudioPalette }) {
  const cards = [
    { img: "/images/ourway/ridge-crest.jpg", title: "Κίσσαβος, κορυφογραμμή", meta: "1 ημέρα · Μέτρια" },
    { img: "/images/ourway/waterfall-cliff.jpg", title: "Καταρράκτες & φαράγγια", meta: "2 ημέρες · Εύκολη" },
  ];
  return (
    <div style={vars(p, "dark")} className="flex h-full flex-col bg-ink text-bone">
      <TopBar />
      <div className="px-3 pt-3">
        <p className="text-[0.45rem] font-semibold uppercase tracking-[0.2em] text-fog">— Εκδρομές</p>
        <p className="mt-1 font-display text-[1rem] leading-tight">Επόμενες εμπειρίες</p>
      </div>
      <div className="mt-2.5 space-y-2 px-3">
        {cards.map((c, i) => (
          <div key={c.title} className="overflow-hidden rounded-md bg-forest">
            <div className="relative h-14">
              <Image src={c.img} alt="" fill sizes="220px" className="object-cover" />
              <span className="absolute left-1.5 top-1.5 rounded-full bg-ink/80 px-1.5 py-0.5 text-[0.42rem] font-semibold text-bone">12 Ιουν</span>
            </div>
            <div className="flex items-end justify-between gap-2 p-2">
              <div>
                <p className="text-[0.45rem] font-semibold tabular-nums text-mint">0{i + 1}</p>
                <p className="font-display text-[0.7rem] leading-tight">{c.title}</p>
                <p className="mt-0.5 text-[0.45rem] text-fog">{c.meta}</p>
              </div>
              <span className="shrink-0 rounded-full border border-turquoise px-1.5 py-0.5 text-[0.42rem] font-semibold text-turquoise">Κράτηση</span>
            </div>
          </div>
        ))}
      </div>
      <div style={vars(p, "panel")} className="mt-auto bg-ink px-3 pb-3 pt-2.5 text-bone">
        <p className="font-display text-[0.75rem] leading-tight">Ζήσε τον τόπο, όχι μόνο τη θέα.</p>
        <div className="mt-1.5 flex justify-between text-[0.45rem] text-fog">
          <span>Εκδρομές · Γκαλερί · Επικοινωνία</span>
          <span className="font-semibold text-turquoise">Instagram</span>
        </div>
      </div>
    </div>
  );
}

/** Screen 3: the same palette in light mode — story text, a form card, a brand panel. */
function LightScreen({ p }: { p: StudioPalette }) {
  return (
    <div style={vars(p, "light")} className="flex h-full flex-col bg-ink text-bone">
      <TopBar />
      <div className="px-3 pt-3">
        <p className="text-[0.45rem] font-semibold uppercase tracking-[0.2em] text-turquoise">— Tailor-made</p>
        <p className="mt-1 font-display text-[1rem] leading-tight">Σχεδίασε τη δική σου εμπειρία</p>
        <p className="mt-1 text-[0.5rem] leading-relaxed text-fog">Για παρέες, οικογένειες και ομάδες — στον ρυθμό σας.</p>
      </div>
      <div className="relative mx-3 mt-2.5 h-16 overflow-hidden rounded-md">
        <Image src="/images/ourway/meadow-group.jpg" alt="" fill sizes="220px" className="object-cover" />
      </div>
      <div className="mx-3 mt-2.5 space-y-1.5 rounded-md bg-forest p-2">
        <p className="text-[0.45rem] font-semibold text-bone">Όνομα</p>
        <div className="h-4 rounded-sm border border-bone/25 bg-limestone/70" />
        <p className="text-[0.45rem] font-semibold text-bone">Email</p>
        <div className="h-4 rounded-sm border border-bone/25 bg-limestone/70" />
        <span className="mt-1 inline-block rounded-full bg-cta px-2.5 py-1 text-[0.5rem] font-semibold text-on-cta">Αποστολή ↗</span>
      </div>
      <div style={vars(p, "panel")} className="mt-auto bg-ink px-3 pb-3 pt-2.5 text-bone">
        <p className="text-[0.45rem] font-semibold uppercase tracking-[0.2em] text-mint">Ιδιωτικά ταξίδια</p>
        <p className="mt-0.5 font-display text-[0.75rem] leading-tight">Μια μέρα μόνο για την παρέα σας.</p>
        <p className="mt-1 text-[0.5rem] font-semibold text-turquoise">Πες μας τι αναζητάς ↗</p>
      </div>
    </div>
  );
}

/* ── Picker ─────────────────────────────────────────────────────────────── */

function PalettePill({ p, selected, onSelect }: { p: StudioPalette; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected} className="group flex w-20 flex-col items-center gap-2 text-center">
      <span
        className={cn(
          "relative flex h-28 w-12 flex-col overflow-hidden rounded-full ring-1 ring-ink/10 transition",
          selected ? "ring-[3px] ring-turquoise ring-offset-2 ring-offset-white" : "group-hover:-translate-y-0.5 group-hover:ring-ink/30",
        )}
      >
        {p.swatches.map((c, i) => (
          <span key={`${c}-${i}`} className="flex-1" style={{ background: c }} />
        ))}
        {selected && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-6 items-center justify-center rounded-full bg-white text-ink shadow">
              <Check aria-hidden className="size-3.5" strokeWidth={3} />
            </span>
          </span>
        )}
      </span>
      <span className={cn("text-[0.7rem] leading-tight", selected ? "font-semibold text-ink" : "text-bark")}>{p.name}</span>
      {p.current && <span className="-mt-1 rounded-full bg-deep-teal/10 px-1.5 py-0.5 text-[0.6rem] font-semibold text-deep-teal">Τρέχουσα</span>}
    </button>
  );
}

/* ── Page ───────────────────────────────────────────────────────────────── */

export function ColourStudioAdmin({ previewOnSite }: { previewOnSite: boolean }) {
  const current = studioPalettes.find((p) => p.current) ?? studioPalettes[0];
  const [selectedId, setSelectedId] = useState(current.id);
  const [view, setView] = useState<"phone" | "all">("phone");
  const [photo, setPhoto] = useState(PHOTOS[0].src);
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [onSite, setOnSite] = useState<string | null>(null);
  const selected = studioPalettes.find((p) => p.id === selectedId) ?? current;

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
      setOnSite(localStorage.getItem(STUDIO_STORAGE_KEY));
    } catch {}
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, StudioPalette[]>();
    for (const p of studioPalettes) map.set(p.group, [...(map.get(p.group) ?? []), p]);
    return [...map.entries()];
  }, []);

  const tryOnSite = () => {
    try {
      if (selected.current) localStorage.removeItem(STUDIO_STORAGE_KEY);
      else localStorage.setItem(STUDIO_STORAGE_KEY, selected.id);
      setOnSite(selected.current ? null : selected.id);
    } catch {}
    window.open("/el", "_blank", "noopener");
  };
  const clearSite = () => {
    try {
      localStorage.removeItem(STUDIO_STORAGE_KEY);
    } catch {}
    setOnSite(null);
  };
  const onSiteName = studioPalettes.find((p) => p.id === onSite)?.name;

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Προβολή" className="inline-flex rounded-lg bg-white p-1 ring-1 ring-ink/10">
          {([
            ["phone", "Προεπισκόπηση", Eye],
            ["all", "Σύγκριση όλων", LayoutGrid],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              role="tab"
              aria-selected={view === key}
              onClick={() => setView(key)}
              className={cn(
                "inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition",
                view === key ? "bg-forest text-bone" : "text-bark hover:text-ink",
              )}
            >
              <Icon aria-hidden className="size-4" />
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Συσκευή" className="inline-flex rounded-lg bg-white p-1 ring-1 ring-ink/10">
          {([
            ["mobile", "Κινητό", Smartphone],
            ["desktop", "Υπολογιστής", Monitor],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              aria-pressed={device === key}
              onClick={() => setDevice(key)}
              className={cn(
                "inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition",
                device === key ? "bg-forest text-bone" : "text-bark hover:text-ink",
              )}
            >
              <Icon aria-hidden className="size-4" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2" aria-label="Φωτογραφία αρχικής">
          <span className="text-xs text-bark">Φωτογραφία:</span>
          {PHOTOS.map((ph) => (
            <button
              key={ph.src}
              type="button"
              onClick={() => setPhoto(ph.src)}
              aria-pressed={photo === ph.src}
              title={ph.label}
              className={cn(
                "relative size-9 overflow-hidden rounded-full ring-1 ring-ink/10 transition",
                photo === ph.src ? "ring-[3px] ring-turquoise ring-offset-2 ring-offset-white" : "opacity-75 hover:opacity-100",
              )}
            >
              <Image src={ph.src} alt={ph.label} fill sizes="40px" className="object-cover" />
            </button>
          ))}
        </div>
        {onSiteName && (
          <p className="inline-flex items-center gap-2 text-sm text-bark">
            Στην ιστοσελίδα (μόνο εσύ): <strong className="text-ink">{onSiteName}</strong>
            <button type="button" onClick={clearSite} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-ink hover:bg-ink/5">
              <RotateCcw aria-hidden className="size-3.5" /> Επαναφορά
            </button>
          </p>
        )}
      </div>

      {view === "phone" ? (
        <section className="admin-card overflow-hidden">
          <div className="bg-[radial-gradient(ellipse_at_top,rgb(0_0_0/0.04),transparent_70%)] px-4 pb-6 pt-7">
            {device === "mobile" ? (
              <div className="-mx-4 flex gap-5 overflow-x-auto px-4 pb-2 sm:justify-center">
                <Phone label="Αρχική · σκοτεινή"><HomeScreen p={selected} photo={photo} /></Phone>
                <Phone label="Εμπειρίες · σκοτεινή"><ExperiencesScreen p={selected} /></Phone>
                <Phone label="Tailor-made · φωτεινή"><LightScreen p={selected} /></Phone>
              </div>
            ) : (
              <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Browser label="Αρχική · σκοτεινή"><DesktopHome p={selected} photo={photo} /></Browser>
                </div>
                <Browser label="Εμπειρίες · σκοτεινή"><DesktopExperiences p={selected} /></Browser>
                <Browser label="Tailor-made · φωτεινή"><DesktopLight p={selected} /></Browser>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-4 border-t border-ink/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                {selected.name}
                {selected.current && <span className="ml-2 rounded-full bg-deep-teal/10 px-2 py-0.5 text-xs font-semibold text-deep-teal">Τρέχουσα παλέτα</span>}
              </p>
              <p className="mt-0.5 text-sm text-bark">{selected.description}</p>
            </div>
            <ul className="flex shrink-0 gap-1.5">
              {selected.swatches.map((c, i) => (
                <li key={`${c}-${i}`} className="flex flex-col items-center gap-1">
                  <span className="size-8 rounded-md ring-1 ring-ink/10" style={{ background: c }} />
                  <span className="font-mono text-[0.6rem] uppercase text-bark">{c.replace("#", "")}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <section
          className={cn(
            "grid justify-items-center gap-x-4 gap-y-8",
            device === "mobile" ? "grid-cols-[repeat(auto-fill,minmax(13.5rem,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(20rem,1fr))] gap-x-6",
          )}
        >
          {studioPalettes.map((p) => (
            <button key={p.id} type="button" onClick={() => { setSelectedId(p.id); setView("phone"); }} className="group w-full text-left">
              {device === "mobile" ? (
                <Phone label={p.current ? `${p.name} · τρέχουσα` : p.name}><HomeScreen p={p} photo={photo} /></Phone>
              ) : (
                <Browser label={p.current ? `${p.name} · τρέχουσα` : p.name}><DesktopHome p={p} photo={photo} /></Browser>
              )}
            </button>
          ))}
        </section>
      )}

      <section className="admin-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Παλέτες</h2>
        <p className="mt-1 text-sm text-bark">Διάλεξε μια παλέτα — οι οθόνες αλλάζουν αμέσως.</p>
        {groups.map(([group, list]) => (
          <div key={group} className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-bark">{GROUP_LABELS[group] ?? group}</h3>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-5">
              {list.map((p) => (
                <PalettePill key={p.id} p={p} selected={p.id === selected.id} onSelect={() => setSelectedId(p.id)} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <div className="sticky bottom-4 z-10 flex justify-center">
        {previewOnSite ? (
          <button
            type="button"
            onClick={tryOnSite}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-7 text-sm font-semibold text-on-cta shadow-[0_12px_30px_-12px_rgb(0_0_0/0.5)] transition hover:brightness-105"
            style={vars(selected, "dark")}
          >
            <ExternalLink aria-hidden className="size-4" />
            Δοκιμή «{selected.name}» στην ιστοσελίδα
            <ArrowUpRight aria-hidden className="size-4" />
          </button>
        ) : (
          <p className="rounded-full bg-white px-4 py-2 text-xs text-bark shadow ring-1 ring-ink/10">
            Η δοκιμή στην ιστοσελίδα λειτουργεί μόνο στην τοπική έκδοση (npm run dev).
          </p>
        )}
      </div>
    </div>
  );
}
