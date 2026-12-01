"use client";

/**
 * Colour Studio (TEMPORARY) — desktop previews. Each screen is laid out at a
 * real desktop size (1280×800) and scaled down to fit its browser frame, so
 * it reads like the actual site on a PC. Colours come from the palette's role
 * variables on each screen's own element (roleVars), as in the phone previews.
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/site";
import { roleVars, type PreviewMode, type StudioPalette } from "@/components/dev/colour-studio/palettes";

const W = 1280;
const H = 800;

const vars = (p: StudioPalette, mode: PreviewMode) => roleVars(p.tokens, mode) as React.CSSProperties;

/** Browser window that scales a 1280×800 page to whatever width it is given. */
export function Browser({ children, label }: { children: React.ReactNode; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <figure className="flex w-full flex-col items-center gap-2.5">
      <div className="w-full overflow-hidden rounded-xl bg-neutral-100 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)] ring-1 ring-black/10">
        <div className="flex items-center gap-3 px-3 py-2">
          <span aria-hidden className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-neutral-300" />
            <span className="size-2.5 rounded-full bg-neutral-300" />
            <span className="size-2.5 rounded-full bg-neutral-300" />
          </span>
          <span className="mx-auto w-full max-w-xs truncate rounded-md bg-white px-3 py-1 text-center text-[0.65rem] text-neutral-500">
            ourway-activities.gr
          </span>
          <span aria-hidden className="w-10" />
        </div>
        <div ref={ref} className="relative w-full overflow-hidden" style={{ aspectRatio: `${W} / ${H}` }}>
          {scale > 0 && (
            <div className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
              {children}
            </div>
          )}
        </div>
      </div>
      {label && <figcaption className="text-xs font-medium text-bark">{label}</figcaption>}
    </figure>
  );
}

function Nav({ solid = false }: { solid?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-14 py-6 ${solid ? "border-b border-bone/10 bg-ink" : ""}`}>
      <span className="relative block size-14 overflow-hidden rounded-full bg-white">
        <Image src={siteConfig.logo.src} alt="" fill sizes="112px" className="object-contain" />
      </span>
      <div className="flex items-center gap-8 text-[0.9rem] font-medium text-bone/85">
        <span>Εκδρομές</span>
        <span>Προορισμοί</span>
        <span>Γκαλερί</span>
        <span>Επικοινωνία</span>
        <span className="text-xs font-semibold tracking-wider">GR / EN</span>
        <span className="flex size-11 items-center justify-center rounded-full border border-bone/25 text-sm">☀</span>
        <span className="rounded-full bg-cta px-6 py-3 text-[0.9rem] font-semibold text-on-cta">Ενδιαφέρομαι ↗</span>
      </div>
    </div>
  );
}

/** Homepage: full-width photo hero, then the philosophy section (dark mode). */
export function DesktopHome({ p, photo }: { p: StudioPalette; photo: string }) {
  return (
    <div style={vars(p, "dark")} className="h-full bg-ink text-bone">
      <div className="relative h-[560px]">
        <Image src={photo} alt="" fill sizes="1000px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink from-5% via-ink/55 via-50% to-ink/15" />
        <div className="absolute inset-x-0 top-0"><Nav /></div>
        <div className="absolute inset-x-0 bottom-0 grid grid-cols-12 items-end gap-10 px-14 pb-12">
          <div className="col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bone/80">Φύση · Πολιτισμός · Συνάντηση</p>
            <p className="mt-4 font-display text-[4.75rem] leading-[0.95]">Βγες έξω.</p>
            <p className="font-display text-[5.5rem] italic leading-[0.95] text-turquoise">Βρες τον δρόμο σου.</p>
          </div>
          <div className="col-span-5">
            <p className="text-lg leading-relaxed text-bone/85">Δεν πρόκειται απλώς για έναν προορισμό. Είναι ένας τόπος που γνωρίζεις από κοντά.</p>
            <div className="mt-6 flex gap-3">
              <span className="rounded-full bg-cta px-7 py-3.5 font-semibold text-on-cta">Ξεκίνα την εμπειρία ↗</span>
              <span className="rounded-full border border-bone/40 px-7 py-3.5 font-semibold">Η φιλοσοφία μας</span>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-12 gap-10 px-14 pt-14">
        <p className="col-span-4 text-xs font-semibold uppercase tracking-[0.22em] text-mint">(01) Φιλοσοφία</p>
        <div className="col-span-8">
          <p className="font-display text-4xl leading-tight">Μπορείς να επισκεφθείς έναν τόπο. Ή μπορείς να τον ζήσεις.</p>
          <p className="mt-4 text-lg text-fog">Μονοπάτια, τραπέζια, ιστορίες — με τους ανθρώπους του τόπου.</p>
          <p className="mt-4 font-semibold text-turquoise">Διάβασε τη φιλοσοφία μας ↗</p>
        </div>
      </div>
    </div>
  );
}

/** Experiences: three cards on the secondary surface, then the brand-panel footer (dark mode). */
export function DesktopExperiences({ p }: { p: StudioPalette }) {
  const cards = [
    { img: "/images/ourway/ridge-crest.jpg", title: "Κίσσαβος, κορυφογραμμή", meta: "1 ημέρα · Μέτρια", date: "12 Ιουν" },
    { img: "/images/ourway/waterfall-cliff.jpg", title: "Καταρράκτες & φαράγγια", meta: "2 ημέρες · Εύκολη", date: "26 Ιουν" },
    { img: "/images/ourway/forest-bridge.jpg", title: "Δάσος & πέτρινα γεφύρια", meta: "1 ημέρα · Εύκολη", date: "3 Ιουλ" },
  ];
  return (
    <div style={vars(p, "dark")} className="relative h-full bg-ink text-bone">
      <Nav solid />
      <div className="flex items-end justify-between px-14 pt-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-fog">— Εκδρομές</p>
          <p className="mt-3 font-display text-5xl">Επόμενες εμπειρίες</p>
        </div>
        <p className="font-semibold text-turquoise">Όλες οι εμπειρίες ↗</p>
      </div>
      <div className="mt-9 grid grid-cols-3 gap-6 px-14">
        {cards.map((c, i) => (
          <div key={c.title} className="overflow-hidden rounded-lg bg-forest">
            <div className="relative h-44">
              <Image src={c.img} alt="" fill sizes="420px" className="object-cover" />
              <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-bone">{c.date}</span>
            </div>
            <div className="flex items-end justify-between gap-4 p-6">
              <div>
                <p className="text-xs font-semibold tabular-nums text-mint">0{i + 1}</p>
                <p className="mt-1 font-display text-2xl leading-tight">{c.title}</p>
                <p className="mt-1 text-sm text-fog">{c.meta}</p>
              </div>
              <span className="shrink-0 rounded-full border border-turquoise px-4 py-1.5 text-sm font-semibold text-turquoise">Κράτηση</span>
            </div>
          </div>
        ))}
      </div>
      <div style={vars(p, "panel")} className="absolute inset-x-0 bottom-0 flex h-[140px] items-center justify-between bg-ink px-14 text-bone">
        <p className="font-display text-3xl">Ζήσε τον τόπο, όχι μόνο τη θέα.</p>
        <div className="flex gap-8 text-sm text-fog">
          <span>Εκδρομές</span>
          <span>Γκαλερί</span>
          <span>Επικοινωνία</span>
          <span className="font-semibold text-turquoise">Instagram ↗</span>
        </div>
      </div>
    </div>
  );
}

/** Tailor-made in light mode: story text + photo, form card, brand panel. */
export function DesktopLight({ p }: { p: StudioPalette }) {
  return (
    <div style={vars(p, "light")} className="relative h-full bg-ink text-bone">
      <Nav solid />
      <div className="grid grid-cols-12 gap-12 px-14 pt-12">
        <div className="col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-turquoise">— Tailor-made</p>
          <p className="mt-3 font-display text-5xl leading-tight">Σχεδίασε τη δική σου εμπειρία</p>
          <p className="mt-4 text-lg text-fog">Για παρέες, οικογένειες και ομάδες — στον ρυθμό σας.</p>
          <div className="relative mt-7 h-52 overflow-hidden rounded-lg">
            <Image src="/images/ourway/meadow-group.jpg" alt="" fill sizes="600px" className="object-cover" />
          </div>
        </div>
        <div className="col-span-6">
          <div className="space-y-3 rounded-lg bg-forest p-8">
            {["Όνομα", "Email", "Τηλέφωνο"].map((l) => (
              <div key={l}>
                <p className="text-sm font-semibold">{l}</p>
                <div className="mt-1.5 h-11 rounded-md border border-bone/25 bg-limestone/70" />
              </div>
            ))}
            <div>
              <p className="text-sm font-semibold">Τι σας ενδιαφέρει;</p>
              <div className="mt-1.5 h-16 rounded-md border border-bone/25 bg-limestone/70" />
            </div>
            <span className="mt-2 inline-block rounded-full bg-cta px-7 py-3 font-semibold text-on-cta">Αποστολή αιτήματος ↗</span>
          </div>
        </div>
      </div>
      <div style={vars(p, "panel")} className="absolute inset-x-0 bottom-0 flex h-[120px] items-center justify-between bg-ink px-14 text-bone">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-mint">Ιδιωτικά ταξίδια</p>
          <p className="mt-1 font-display text-3xl">Μια μέρα μόνο για την παρέα σας.</p>
        </div>
        <p className="font-semibold text-turquoise">Πες μας τι αναζητάς ↗</p>
      </div>
    </div>
  );
}
