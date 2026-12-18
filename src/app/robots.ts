import type { MetadataRoute } from "next";
import { isProductionBuild, siteConfig } from "@/lib/site";
import { isComingSoonMode } from "@/lib/coming-soon";

export default function robots(): MetadataRoute.Robots {
  // Crawling stays allowed everywhere: a crawler has to fetch a page to see
  // its "noindex" (Coming Soon, test hosts and admin all send one). The
  // sitemap is advertised only by the launched production site.
  const advertise = siteConfig.indexable && isProductionBuild() && !isComingSoonMode();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    ...(advertise && { sitemap: `${siteConfig.url}/sitemap.xml` }),
  };
}
