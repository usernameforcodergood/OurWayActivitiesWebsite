import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath, routes } from "@/i18n/routes";
import type { PublicExcursion } from "@/lib/cms/types";
import { formatDateShort } from "@/lib/bookings/format";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle, type Surface } from "@/components/ui/SectionTitle";

/** Published events (soonest first). Renders nothing when there are none. */
export function UpcomingEvents({ items, locale, t, today, surface = "primary" }: { items: PublicExcursion[]; locale: Locale; t: Dictionary; today: string; surface?: Surface }) {
  if (!items.length) return null;
  const e = t.home.events;
  return (
    <section aria-labelledby="events-title" data-surface={surface} className="bg-ink py-20 text-bone md:py-28">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <SectionLabel size="lg" className="text-fog">{e.label}</SectionLabel>
          <SectionTitle id="events-title" className="mt-8">
            {e.title}
          </SectionTitle>
        </div>
        <ul className="border-t border-bone/15 md:col-span-6 md:col-start-7">
          {items.map((ev) => {
            const next = ev.departures.find((d) => d.date > today && d.status !== "cancelled" && d.status !== "completed");
            return (
              <li key={ev.slug} className="border-b border-bone/15">
                <Link href={localePath(locale, `${routes.activities}/${ev.slug}`)} className="group flex items-start justify-between gap-6 py-7">
                  <span>
                    <span className="text-eyebrow text-mint">
                      {next ? <time dateTime={next.date}>{formatDateShort(next.date, locale)}</time> : e.datesTbd}
                      {ev.destination && ` · ${ev.destination}`}
                    </span>
                    <span className="text-display-sm mt-3 block transition-colors duration-500 group-hover:text-turquoise">{ev.title}</span>
                    <span className="mt-2 block text-fog">{ev.summary}</span>
                  </span>
                  <ArrowUpRight aria-label={e.view} className="mt-1 size-5 shrink-0 text-turquoise transition-transform duration-500 group-hover:rotate-45" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
