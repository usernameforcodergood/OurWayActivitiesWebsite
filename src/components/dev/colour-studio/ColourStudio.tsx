"use client";

/**
 * Colour Studio preview pill — TEMPORARY. Palettes are chosen in the admin
 * (/admin/colours); "Try on the site" stores the choice in localStorage, the
 * pre-paint script (colourStudioScript) applies it, and this pill shows which
 * palette is being previewed, with a button to return to the real colours.
 * Only this browser is affected; the site's real palette lives in theme.css.
 *
 * Shown only in development, or when NEXT_PUBLIC_COLOUR_STUDIO=1
 * (see src/app/[locale]/layout.tsx). To remove the tool: delete
 * src/components/dev/colour-studio/, src/app/admin/(panel)/colours/,
 * src/app/admin/_components/colour-studio/, and the lines marked
 * "Colour Studio" in the layout and AdminShell.
 */
import { useEffect, useState } from "react";
import { Palette, X } from "lucide-react";
import { STUDIO_STORAGE_KEY, studioPalettes } from "./palettes";
import "./colour-studio.css";

const TOKEN_KEYS = Array.from(new Set(studioPalettes.flatMap((p) => Object.keys(p.tokens))));

function clearPalette() {
  const root = document.documentElement;
  root.classList.add("studio-fade");
  for (const key of TOKEN_KEYS) root.style.removeProperty(`--color-${key}`);
  delete root.dataset.studio;
  window.setTimeout(() => root.classList.remove("studio-fade"), 320);
  try {
    localStorage.removeItem(STUDIO_STORAGE_KEY);
  } catch {}
}

export function ColourStudio() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the palette is applied before paint by colourStudioScript; read it after mount
    setActive(document.documentElement.dataset.studio ?? null);
  }, []);

  const palette = studioPalettes.find((p) => p.id === active);
  if (!palette) return null;

  return (
    <div className="colour-studio-pill" role="status">
      <Palette aria-hidden className="size-4 shrink-0" />
      <span className="truncate">
        Preview: <strong>{palette.name}</strong>
      </span>
      <button
        type="button"
        onClick={() => {
          clearPalette();
          setActive(null);
        }}
        aria-label="Stop palette preview"
        title="Back to the site's colours"
      >
        <X aria-hidden className="size-3.5" />
      </button>
    </div>
  );
}
