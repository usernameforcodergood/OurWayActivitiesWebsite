import { Check } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath, routes } from "@/i18n/routes";
import type { MediaKey } from "@/content/media";
import { SectionTitle, type Surface } from "@/components/ui/SectionTitle";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ExplorePanel } from "./ExplorePanel";
import { GalleryPanel } from "./GalleryPanel";
import { TrailConnector, TrailStart } from "./TrailConnector";

/**
 * Between two panels: a block of its own with one stretch of the dashed trail.
 * It swings around the centre, leaning towards the text side of the zig-zag
 * on lg+ (right, left, right). Each stretch starts where the previous one
 * ended, so scrolling down reads as one route.
 */
const TRAIL_HEIGHT = "h-44 md:h-56 lg:h-72";

/** Gallery panel: the large photo, then the strip (a landscape, a village, a tradition). */
const GALLERY_PHOTOS: MediaKey[] = ["owRidgeCrest", "owCairnClouds", "owStoneLane", "owWorkshopTable"];

/**
 * "Explore" chapter: the three ways in, one under the other on a single
 * surface. Tailor-Made comes first and sets the layout; Excursions and
 * Gallery use the same panel with the photo swapping sides.
 */
export function DiscoverSection({
  locale,
  t,
  surface = "primary",
}: {
  locale: Locale;
  t: Pick<Dictionary["home"], "discover" | "private">;
  surface?: Surface;
}) {
  const d = t.discover;
  const tm = t.private;
  return (
    <section aria-labelledby="discover-title" data-surface={surface} className="relative bg-ink text-bone">
      <div className="container-x relative pt-[var(--section-y)] pb-16 md:pb-24">
        {/* Where the trail begins (lg+): an X beside the title, arcing down to the Tailor-Made text. */}
        <TrailStart className="absolute inset-y-0 right-0 hidden w-1/2 lg:block" />
        <SectionLabel size="lg" className="text-fog">{d.label}</SectionLabel>
        <SectionTitle id="discover-title" className="mt-8">
          {d.title}
        </SectionTitle>
      </div>

      {/* 1. Tailor-Made: the photo is aimed at the faces so all three travellers stay in view. */}
      <ExplorePanel
        id="private-title"
        locale={locale}
        image="owEverest"
        imgClassName="object-[50%_68%] lg:object-[66%_50%]"
        label={tm.label}
        tagline={tm.tagline}
        title={tm.title}
        body={tm.body}
        cta={tm.cta}
        href={localePath(locale, routes.tailorMade)}
      >
        <ul className="mt-10 grid max-w-xl gap-4">
          {tm.points.map((p) => (
            <li key={p} className="flex items-start gap-3 border-t border-bone/15 pt-4">
              <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-mint" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </ExplorePanel>

      {/* Trail: Tailor-Made (text right) → Excursions (text left) */}
      <TrailConnector from={[0.64, 0.66]} to={[0.36, 0.34]} className={TRAIL_HEIGHT} />

      {/* 2. Excursions */}
      <ExplorePanel
        id="excursions-title"
        locale={locale}
        image="owMeadowGroup"
        reverse
        label={d.excursions.label}
        tagline={d.excursions.tagline}
        title={d.excursions.title}
        body={d.excursions.body}
        cta={d.excursions.cta}
        href={localePath(locale, routes.activities)}
      >
        <ul className="mt-10 grid max-w-xl gap-4">
          {d.excursions.points.map((p) => (
            <li key={p} className="flex items-start gap-3 border-t border-bone/15 pt-4">
              <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-mint" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </ExplorePanel>

      {/* Trail: Excursions (text left) → Gallery (text right) */}
      <TrailConnector from={[0.36, 0.34]} to={[0.64, 0.66]} className={TRAIL_HEIGHT} />

      {/* 3. Gallery: a strip of photos takes the place of the check list; a click swaps one into the large frame. */}
      <GalleryPanel locale={locale} t={d.gallery} href={localePath(locale, routes.gallery)} photos={GALLERY_PHOTOS} />
    </section>
  );
}
