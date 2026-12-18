import { localeMeta, type Locale } from "@/i18n/config";
import { localePath } from "@/i18n/routes";
import { siteConfig } from "./site";

/**
 * Structured data (schema.org JSON-LD). Only facts that exist in verified
 * configuration or the database: no ratings, reviews, prices or addresses.
 */
type JsonLd = Record<string, unknown>;

/**
 * JSON for an inline <script type="application/ld+json">. `<` is escaped so
 * text from the CMS (titles, summaries) can never close the script tag.
 */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(LINE_SEPARATORS, (c) => (c === "\u2028" ? "\\u2028" : "\\u2029"));
}

const LINE_SEPARATORS = new RegExp("[\\u2028\\u2029]", "g");

const abs = (path: string) => (path.startsWith("http") ? path : `${siteConfig.url}${path}`);

/** Organization + WebSite, for the homepage. */
export function organizationJsonLd(locale: Locale): JsonLd[] {
  const { contact, social, logo } = siteConfig;
  const sameAs = social.map((s) => s.href).filter(Boolean);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
      ...(logo.src && { logo: abs(logo.src) }),
      ...(contact.email && { email: contact.email }),
      ...(contact.phone && { telephone: contact.phone.replace(/\s+/g, "") }),
      ...(sameAs.length > 0 && { sameAs }),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      name: siteConfig.name,
      url: abs(localePath(locale)),
      inLanguage: localeMeta[locale].htmlLang,
      publisher: { "@id": `${siteConfig.url}/#organization` },
    },
  ];
}

/** BreadcrumbList: Home → section → page. `path` is the path after the locale. */
export function breadcrumbJsonLd(locale: Locale, items: Array<{ name: string; path: string }>): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(localePath(locale, item.path)),
    })),
  };
}

/** Inline JSON-LD script (server component). */
export function JsonLdScript({ data }: { data: JsonLd | JsonLd[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
