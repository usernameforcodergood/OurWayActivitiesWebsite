import type { ElementType } from "react";
import { cn } from "@/lib/utils";

/**
 * Editorial section marker: "(02) — Label".
 * `size="lg"` is the homepage version: the same dash + uppercase label, scaled
 * up so it reads as the section heading without the bulk of a display title.
 */
export function SectionLabel({
  index,
  children,
  className,
  size = "sm",
  as: Tag = "p",
  id,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "lg";
  as?: ElementType;
  id?: string;
}) {
  const lg = size === "lg";
  return (
    <Tag
      id={id}
      className={cn(
        "flex items-center text-current/70",
        lg
          ? "gap-4 font-sans text-lg font-semibold uppercase leading-none tracking-[0.2em] md:gap-5 md:text-2xl"
          : "text-eyebrow gap-3",
        className,
      )}
    >
      {index && <span className="tabular-nums">({index})</span>}
      <span aria-hidden className={cn("h-px shrink-0 bg-current/40", lg ? "w-12 md:w-16" : "w-8")} />
      <span>{children}</span>
    </Tag>
  );
}
