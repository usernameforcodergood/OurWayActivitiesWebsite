import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ScrubText } from "@/components/animations/ScrubText";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { ParallaxBackground } from "@/components/animations/ParallaxBackground";
import { TextReveal } from "@/components/animations/TextReveal";
import { SectionTitle, type Surface } from "@/components/ui/SectionTitle";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { pad } from "@/lib/utils";

type Props = {
  locale: Locale;
  t: Dictionary["home"]["philosophy"];
  surface?: Surface;
};

/**
 * Section 2 — "Our philosophy", the site's only statement of it (there is no
 * separate Philosophy page): what the name means, the difference between
 * visiting a place and living it, "the way is more than the route", and the
 * three values.
 */
export function BrandPhilosophy({ locale, t, surface = "primary" }: Props) {
  return (
    <section id="philosophy" aria-labelledby="philosophy-title" data-surface={surface} className="section-y relative scroll-mt-0 bg-ink text-bone">
      <div className="container-x grid gap-y-14 md:grid-cols-12 md:gap-x-8">
        <div className="grid gap-6 md:col-span-12 md:grid-cols-12 md:items-center md:gap-8">
          <SectionLabel as="h2" id="philosophy-title" size="lg" className="text-fog md:col-span-6">
            {t.label}
          </SectionLabel>
          <p className="max-w-md font-display text-lg italic leading-snug text-turquoise md:col-span-6 md:col-start-7 md:text-xl">
            {t.intro}
          </p>
        </div>

        <ScrubText
          text={t.statement}
          className="font-display text-display-md md:col-span-11 lg:col-span-10"
        />

        <div className="grid gap-10 md:col-span-12 md:grid-cols-12 md:items-end md:gap-8">
          <ImageReveal
            image="owCoastTrail"
            locale={locale}
            sizes="(min-width: 768px) 30vw, 70vw"
            direction="up"
            parallax={8}
            className="aspect-[4/5] w-[70%] rounded-sm md:col-span-4 md:col-start-2 md:w-full"
          />
          <div className="md:col-span-5 md:col-start-7 md:pb-4">
            <p className="text-lead text-bone/80">{t.aside}</p>
          </div>
        </div>

        {/* "The way is more than the route": the heart of the philosophy, set as its own editorial spread. */}
        <div
          aria-labelledby="the-way-title"
          role="group"
          className="relative isolate mt-6 border-t border-bone/10 pt-14 md:col-span-12 md:mt-10 md:pt-20"
        >
          {/* The open road sits behind the spread, full-bleed and faded into the ink on every edge. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden opacity-45"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent, #000 22%, #000 70%, transparent), linear-gradient(to right, transparent, #000 18%, #000 82%, transparent)",
              maskComposite: "intersect",
              WebkitMaskComposite: "source-in",
            }}
          >
            <ParallaxBackground image="owOpenRoad" locale={locale} decorative />
          </div>
          {/* Full width so the heading keeps its two lines; the space keeps the words apart for screen readers. */}
          <SectionTitle as="h3" id="the-way-title" className="max-w-none">
            {t.wayTitleLines.map((line, i) => (
              <span key={line} className="block">
                {line}
                {i < t.wayTitleLines.length - 1 ? " " : null}
              </span>
            ))}
          </SectionTitle>
          <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-12 md:gap-8">
            <p className="border-l-2 border-turquoise/70 pl-6 font-display text-xl leading-snug text-bone md:col-span-6 md:col-start-2 md:pl-8 md:text-2xl">
              {t.wayBody[0]}
            </p>
            {t.wayBody.slice(1).map((p) => (
              <p key={p} className="text-lead text-bone/80 md:col-span-4 md:col-start-8 md:pt-1">
                {p}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-bone/10 pt-14 md:col-span-12 md:mt-10 md:pt-20">
          <TextReveal as="h3" className="text-eyebrow font-sans text-fog">
            {t.valuesLabel}
          </TextReveal>
          {/* A triptych: one column on phones, three equal columns from tablet up; the middle one steps down on desktop. */}
          <ol className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-3 lg:gap-x-12">
            {t.values.map((v, i) => (
              <li key={v.title} className={i === 1 ? "lg:mt-12" : ""}>
                <p aria-hidden className="font-display text-5xl text-mint/50">
                  {pad(i + 1)}
                </p>
                <h4 className="text-display-sm mt-5 font-display border-t border-bone/15 pt-5">{v.title}</h4>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-bone/70">{v.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
