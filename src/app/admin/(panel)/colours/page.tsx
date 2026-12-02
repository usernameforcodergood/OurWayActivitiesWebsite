import type { Metadata } from "next";
import { Noto_Serif_Display } from "next/font/google";
import { requireAdmin } from "@/lib/auth";
import { t } from "../../_lib/strings";
import { PageHeader } from "../../_components/ui";
import { ColourStudioAdmin } from "../../_components/colour-studio/ColourStudioAdmin";
import { colourStudioEnabled } from "@/components/dev/colour-studio/palettes";

/* Colour Studio (temporary): compare palettes on mock OurWay screens. */

export const metadata: Metadata = { title: t.nav.colours };

// The previews use the site's display font, which the admin doesn't load by default.
const display = Noto_Serif_Display({
  subsets: ["latin", "greek"],
  variable: "--font-noto-serif-display",
  style: ["normal", "italic"],
  display: "swap",
});

export default async function ColoursPage() {
  await requireAdmin();
  return (
    // --font-display (theme.css) resolves at :root, where this font's variable doesn't exist; re-point it here.
    <div className={display.variable} style={{ "--font-display": "var(--font-noto-serif-display), Georgia, serif" } as React.CSSProperties}>
      <PageHeader
        title={t.nav.colours}
        description="Σύγκρινε χρωματικές παλέτες πάνω σε οθόνες της OurWay με πραγματικές φωτογραφίες. Η επιλογή εδώ δεν αλλάζει την ιστοσελίδα — η «Δοκιμή στην ιστοσελίδα» την ανοίγει μόνο για σένα, σε αυτόν τον browser."
      />
      <ColourStudioAdmin previewOnSite={colourStudioEnabled} />
    </div>
  );
}
