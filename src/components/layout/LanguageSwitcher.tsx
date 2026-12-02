"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { locales, localeMeta, type Locale } from "@/i18n/config";
import { switchLocalePath } from "@/i18n/routes";
import { beginLocaleSwitch } from "@/lib/locale-switch";
import { captureAnchor, saveAnchor } from "@/lib/scroll-anchor";
import { cn } from "@/lib/utils";

type Props = {
  locale: Locale;
  /** Accessible group label, e.g. "Language selection". */
  groupLabel: string;
  /** Accessible label for the other-language link, e.g. "Switch to English". */
  switchLabel: string;
  className?: string;
  onNavigate?: () => void;
};

/**
 * "GR / EN" switcher. The other language is a real link to the same page in
 * that language (paths are shared), so it works without JavaScript too. With
 * JavaScript, the content fades across and the visitor stays at the same
 * place in the page (see lib/locale-switch.ts and SmoothScroll).
 */
export function LanguageSwitcher({ locale, groupLabel, switchLabel, className, onNavigate }: Props) {
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();

  const switchTo = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    onNavigate?.();
    // New tab / window etc. stay plain links.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const anchor = captureAnchor();
    saveAnchor(pathname, anchor); // Back returns to this spot, too
    void beginLocaleSwitch(href, anchor).then(() => router.push(href, { scroll: false }));
  };

  return (
    <nav aria-label={groupLabel} className={cn("flex items-center text-xs font-semibold tracking-[0.18em]", className)}>
      {locales.map((l, i) => {
        const active = l === locale;
        return (
          <span key={l} className="flex items-center">
            {i > 0 && (
              <span aria-hidden className="px-1.5 text-current/40">
                /
              </span>
            )}
            {active ? (
              <span aria-current="true" className="inline-flex min-h-11 min-w-9 items-center justify-center">
                {localeMeta[l].short}
              </span>
            ) : (
              <Link
                href={switchLocalePath(pathname, l)}
                hrefLang={localeMeta[l].htmlLang}
                lang={localeMeta[l].htmlLang}
                aria-label={switchLabel}
                onClick={(e) => switchTo(e, switchLocalePath(pathname, l))}
                scroll={false}
                className="inline-flex min-h-11 min-w-9 items-center justify-center text-current/55 transition-colors hover:text-current"
              >
                {localeMeta[l].short}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
