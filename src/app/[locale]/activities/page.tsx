import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { localePath, routes } from "@/i18n/routes";
import { buildMetadata } from "@/lib/metadata";
import { getPublishedExcursions } from "@/lib/cms/public";
import { PageHero } from "@/components/ui/PageHero";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ButtonLink } from "@/components/ui/Button";
import { TextReveal } from "@/components/animations/TextReveal";
import { ExperienceBrowser } from "@/components/activities/ExperienceBrowser";
import { CTASection } from "@/components/sections/CTASection";
import { MapBackdrop } from "@/components/sections/MapBackdrop";
import { pad } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/activities">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getDictionary(locale);
  return buildMetadata({ locale, path: routes.activities, ...t.meta.pages.activities });
}

export default async function ActivitiesPage({ params }: PageProps<"/[locale]/activities">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const a = t.activities;
  const list = await getPublishedExcursions(locale);

  return (
    <>
      <PageHero
        locale={locale}
        eyebrow={a.hero.eyebrow}
        title={a.hero.title}
        lead={a.hero.lead}
        video={{
          // Ambient film from a OurWay hike on Kissavos, behind the title
          src: "/videos/experiences-kissavos-1920.mp4",
          mobileSrc: "/videos/experiences-kissavos-1280.mp4",
          poster: "/videos/experiences-kissavos-poster.jpg",
        }}
      />

      {list.length > 0 && (
        <section aria-labelledby="list-title" className="section-y relative isolate bg-ink text-bone">
          {/* The hand-drawn map: its route runs through the excursion photos like stops on a trail. */}
          <MapBackdrop route="stops" seed={2} className="absolute inset-0 -z-10" />
          <div className="container-x">
            <SectionLabel className="text-fog">{a.listTitle}</SectionLabel>
            <h2 id="list-title" className="sr-only">
              {a.listTitle}
            </h2>
            <ExperienceBrowser items={list} locale={locale} t={a.filters} cta={a.viewExperience} dates={a.availability} />
          </div>
        </section>
      )}

      {/* Honest introductory state while the catalogue is being prepared */}
      <section aria-labelledby="themes-title" className="on-light section-y bg-stone text-ink">
        <div className="container-x grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionLabel className="text-bark">{a.emptyLabel}</SectionLabel>
            <TextReveal as="h2" className="text-display-md mt-8">
              {list.length ? a.themesTitle : a.emptyTitle}
            </TextReveal>
            {list.length === 0 && <p className="text-lead mt-6 text-bark">{a.emptyBody}</p>}
            <ButtonLink href={localePath(locale, routes.contact)} className="mt-10">
              {a.emptyCta}
            </ButtonLink>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <h3 id="themes-title" className="text-eyebrow mb-6 font-sans text-bark">
              {a.themesTitle}
            </h3>
            <ol className="border-t border-ink/15">
              {t.home.showcase.items.map((item, i) => (
                <li key={item.title} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-ink/15 py-7">
                  <span className="text-eyebrow pt-2 tabular-nums text-bark">{pad(i + 1)}</span>
                  <div>
                    <p className="text-display-sm">{item.title}</p>
                    <p className="mt-2 text-bark">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Closing invitation (moved here from the homepage): a group on the trail. */}
      <CTASection locale={locale} t={t.home.cta} image="owSlopeAscent" />
    </>
  );
}
