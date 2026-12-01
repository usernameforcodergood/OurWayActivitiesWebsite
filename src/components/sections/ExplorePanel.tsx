import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { MediaKey } from "@/content/media";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * One panel of the homepage "Explore" chapter. This is the Tailor-Made layout,
 * unchanged, made reusable so Excursions and Gallery follow the same logic:
 * lg+: a full-height photo on one half that drifts inside its frame while
 * scrolling (parallax), the text on the other half. Below lg (phones,
 * tablets): the photo sits above the text.
 * `reverse` puts the photo on the right, so the panels zig-zag down the page.
 */
export function ExplorePanel({
  id,
  locale,
  image,
  imgClassName,
  reverse = false,
  label,
  tagline,
  title,
  body,
  cta,
  href,
  children,
}: {
  id: string;
  locale: Locale;
  image: MediaKey;
  imgClassName?: string;
  reverse?: boolean;
  label: string;
  tagline: string;
  title: string;
  body: string;
  cta: string;
  href: string;
  /** What sits between the body and the button: a check list, a photo strip. */
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="relative overflow-clip">
      <div className="grid lg:grid-cols-12">
        <div className={cn("relative lg:col-span-6", reverse && "lg:order-2")}>
          <ImageReveal
            image={image}
            locale={locale}
            sizes="(min-width: 1024px) 50vw, 100vw"
            direction={reverse ? "right" : "left"}
            parallax={6}
            className="aspect-[4/5] md:aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto"
            imgClassName={imgClassName}
          />
        </div>
        <div className={cn("section-y container-x flex flex-col justify-center lg:col-span-6", reverse ? "lg:order-1 lg:pr-12" : "lg:pl-12")}>
          <SectionLabel size="lg" className="text-fog">{label}</SectionLabel>
          <p className="text-eyebrow mt-6 text-mint">{tagline}</p>
          <SectionTitle id={id} as="h3" by="words" className="mt-4">
            {title}
          </SectionTitle>
          <p className="text-lead mt-8 max-w-xl text-bone/85">{body}</p>
          {children}
          <ButtonLink href={href} className="mt-12 self-start">
            {cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
