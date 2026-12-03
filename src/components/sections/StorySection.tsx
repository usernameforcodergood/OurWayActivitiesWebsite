import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { TextReveal } from "@/components/animations/TextReveal";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { LayeredImages } from "@/components/animations/LayeredImages";
import { pad } from "@/lib/utils";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle, type Surface } from "@/components/ui/SectionTitle";
import { MapBackdrop } from "./MapBackdrop";

type Block = Dictionary["home"]["story"]["blocks"][number];

function BlockText({ block, index, className }: { block: Block; index: number; className?: string }) {
  return (
    <div data-map-text className={className}>
      <p className="text-eyebrow mb-6 flex items-center gap-3 text-fog">
        <span className="tabular-nums">{pad(index + 1)}</span>
        <span aria-hidden className="h-px w-8 bg-current/40" />
        {block.kicker}
      </p>
      <TextReveal as="h3" className="text-display-md">
        {block.title}
      </TextReveal>
      <p className="text-lead mt-6 max-w-lg text-fog">{block.body}</p>
    </div>
  );
}

/**
 * Section 3 — four compositions that deliberately differ:
 * image-left / text-left / image-left / layered asymmetric. Behind them, a
 * light hand-drawn map: a few trees, little houses and mountains, and a dashed
 * route past the four blocks (data-map-* marks what the map keeps clear of).
 */
export function StorySection({ locale, t, surface = "primary" }: { locale: Locale; t: Dictionary["home"]["story"]; surface?: Surface }) {
  const [nature, culture, people, place] = t.blocks;

  return (
    <section aria-labelledby="story-title" data-surface={surface} className="relative isolate bg-ink text-bone">
      {/* isolate: the map sits behind the content but above the section background */}
      <MapBackdrop className="absolute inset-0 -z-10" />
      <div data-map-avoid className="container-x section-y pb-0">
        <SectionLabel size="lg" className="text-fog">{t.label}</SectionLabel>
        <SectionTitle id="story-title" className="mt-8">
          {t.title}
        </SectionTitle>
      </div>

      {/* A — image left, text right */}
      <div data-map-row className="container-x grid items-center gap-10 pt-20 md:grid-cols-12 md:gap-8 md:pt-32">
        <ImageReveal
          image="owWaterfall"
          locale={locale}
          sizes="(min-width: 768px) 55vw, 100vw"
          direction="left"
          parallax={10}
          className="aspect-[4/5] md:col-span-7 md:aspect-[5/6]"
        />
        <BlockText block={nature} index={0} className="md:col-span-4 md:col-start-9" />
      </div>

      {/* B — text left, image right, with an offset detail image */}
      <div data-map-row className="container-x grid items-center gap-10 pt-28 md:grid-cols-12 md:gap-8 md:pt-48">
        <BlockText block={culture} index={1} className="order-2 md:order-1 md:col-span-4 md:col-start-1" />
        <div className="relative order-1 md:order-2 md:col-span-7 md:col-start-6">
          <ImageReveal
            image="folkDanceMen"
            locale={locale}
            sizes="(min-width: 768px) 55vw, 100vw"
            direction="right"
            parallax={8}
            className="aspect-[5/4]"
          />
          <ImageReveal
            image="owWorkshopPress"
            locale={locale}
            sizes="(min-width: 768px) 20vw, 40vw"
            direction="up"
            className="absolute -bottom-10 -left-4 aspect-[3/4] w-[38%] border-[6px] border-ink md:-bottom-16 md:-left-20 md:w-[34%] md:border-8"
          />
        </div>
      </div>

      {/* C — image left, text right (same composition as A) */}
      <div data-map-row className="container-x grid items-center gap-10 pt-32 md:grid-cols-12 md:gap-8 md:pt-56">
        <ImageReveal
          image="shepherd"
          locale={locale}
          sizes="(min-width: 768px) 55vw, 100vw"
          direction="left"
          parallax={10}
          className="aspect-[4/5] md:col-span-7 md:aspect-[5/6]"
        />
        <BlockText block={people} index={2} className="md:col-span-4 md:col-start-9" />
      </div>

      {/* D — layered, overlapping, asymmetric */}
      <div data-map-row className="container-x section-y">
        <LayeredImages locale={locale} primary="owStoneLane" secondary="owCaveChapel" tertiary="owForestBridge">
          <BlockText block={place} index={3} />
        </LayeredImages>
      </div>
    </section>
  );
}
