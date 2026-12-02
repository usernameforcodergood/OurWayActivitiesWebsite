import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath, routes } from "@/i18n/routes";
import type { PublicAnnouncement } from "@/lib/cms/types";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle, type Surface } from "@/components/ui/SectionTitle";
import { formatNewsDate } from "@/components/news/AnnouncementView";

/** Active announcements strip for the homepage. Renders nothing when empty. */
export function LatestNews({ items, locale, t, surface = "primary" }: { items: PublicAnnouncement[]; locale: Locale; t: Dictionary; surface?: Surface }) {
  if (!items.length) return null;
  const n = t.home.news;
  return (
    <section aria-labelledby="news-title" data-surface={surface} className="bg-ink py-20 text-bone md:py-28">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <SectionLabel size="lg" className="text-fog">{n.label}</SectionLabel>
          <SectionTitle id="news-title" className="mt-8">
            {n.title}
          </SectionTitle>
          <Link href={localePath(locale, routes.news)} className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-turquoise">
            {n.all}
            <ArrowUpRight aria-hidden className="size-4 transition-transform duration-500 group-hover:rotate-45" />
          </Link>
        </div>
        <ul className="border-t border-bone/15 md:col-span-6 md:col-start-7">
          {items.map((a) => (
            <li key={a.slug} className="border-b border-bone/15">
              <Link href={localePath(locale, `${routes.news}/${a.slug}`)} className="group block py-7">
                <time dateTime={a.publishAt} className="text-eyebrow text-mint">
                  {formatNewsDate(a.publishAt, locale)}
                </time>
                <p className="text-display-sm mt-3 transition-colors duration-500 group-hover:text-turquoise">{a.title}</p>
                <p className="mt-2 text-fog">{a.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
