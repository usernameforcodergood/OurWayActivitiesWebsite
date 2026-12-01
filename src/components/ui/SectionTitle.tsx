import type { ElementType } from "react";
import { TextReveal } from "@/components/animations/TextReveal";
import { cn } from "@/lib/utils";

/**
 * Homepage section heading: the same type style as an excursion's page title
 * (PageHero h1, `text-display-lg`), so every section opens with one bold,
 * consistent title.
 */
export function SectionTitle({
  id,
  children,
  as = "h2",
  by,
  className,
}: {
  id?: string;
  children: React.ReactNode;
  as?: ElementType;
  by?: "lines" | "words";
  className?: string;
}) {
  return (
    <TextReveal as={as} id={id} by={by} className={cn("text-display-lg max-w-[16ch]", className)}>
      {children}
    </TextReveal>
  );
}

/**
 * Background of a homepage section. Sections are written in the dark roles
 * (bg-ink, text-bone, text-fog ...); "white" re-points those roles to
 * dark-on-white via [data-surface="white"] in palettes.css.
 */
export type Surface = "primary" | "white";
