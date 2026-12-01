"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { media, type MediaKey } from "@/content/media";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { ExplorePanel } from "./ExplorePanel";

/**
 * Gallery panel of the "Explore" chapter: the Tailor-Made layout with a strip
 * of photos in place of the check list. Clicking a thumbnail swaps it with the
 * large photo (crossfade), so visitors can browse a little before the gallery.
 */
export function GalleryPanel({
  locale,
  t,
  href,
  photos,
}: {
  locale: Locale;
  t: Dictionary["home"]["discover"]["gallery"];
  href: string;
  /** First = the large photo, the rest = the strip. */
  photos: MediaKey[];
}) {
  const [order, setOrder] = useState(photos);
  const [main, ...strip] = order;

  function swap(i: number) {
    setOrder((o) => {
      const next = [...o];
      [next[0], next[i + 1]] = [next[i + 1], next[0]];
      return next;
    });
  }

  return (
    <ExplorePanel
      id="gallery-title"
      locale={locale}
      image={main}
      label={t.label}
      tagline={t.tagline}
      title={t.title}
      body={t.body}
      cta={t.cta}
      href={href}
    >
      <ul className="mt-10 grid max-w-xl grid-cols-3 gap-3 border-t border-bone/15 pt-6">
        {strip.map((key, i) => (
          // Keyed by slot, not photo, so the slot stays put and its photo crossfades.
          <li key={i}>
            <button
              type="button"
              onClick={() => swap(i)}
              aria-label={t.show.replace("{alt}", media[key].alt[locale])}
              className="group block w-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <ImageReveal
                image={key}
                locale={locale}
                decorative
                sizes="(min-width: 1024px) 12vw, 30vw"
                direction="up"
                className="aspect-square"
                imgClassName="transition-[transform,opacity] duration-700 ease-out-expo group-hover:scale-[1.06]"
              />
            </button>
          </li>
        ))}
      </ul>
    </ExplorePanel>
  );
}
