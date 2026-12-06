import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { routes } from "@/i18n/routes";
import { buildMetadata } from "@/lib/metadata";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { media, type MediaItem } from "@/content/media";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getDictionary(locale);
  return buildMetadata({ locale, path: routes.privacy, ...t.meta.pages.privacy });
}

/** Interim privacy notice — must be replaced after legal review. */
export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const p = (await getDictionary(locale)).privacy;
  // Photos whose licence requires attribution (see `credit` in media.ts).
  const credits = (Object.values(media) as MediaItem[]).flatMap((m) => (m.credit ? [m.credit] : []));

  return (
    <article className="bg-ink pb-[var(--section-y)] pt-[calc(var(--header-h)+5rem)] text-bone">
      <div className="container-x max-w-4xl">
        <SectionLabel className="text-fog">{p.eyebrow}</SectionLabel>
        <h1 className="text-display-lg mt-8">{p.title}</h1>
        <p role="note" className="mt-8 border-l-2 border-turquoise bg-turquoise/10 p-4 text-sm text-bone/90">
          {p.draftNotice}
        </p>
        <p className="mt-4 text-sm text-fog">{p.updated}</p>
        <div className="mt-14 space-y-12">
          {p.sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-display-sm">{s.title}</h2>
              <p className="mt-4 leading-relaxed text-bone/80">{s.body}</p>
            </section>
          ))}
          {credits.length > 0 && (
            <section>
              <h2 className="text-display-sm">{p.photoCredits.title}</h2>
              <p className="mt-4 leading-relaxed text-bone/80">{p.photoCredits.intro}</p>
              <ul className="mt-4 space-y-2 leading-relaxed text-bone/80">
                {credits.map((c) => (
                  <li key={c.sourceUrl}>
                    <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                      {c.title[locale]}
                    </a>
                    {`. ${p.photoCredits.by} ${c.author}, `}
                    <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline underline-offset-4">
                      {c.license}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
