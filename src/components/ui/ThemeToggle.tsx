"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { applyThemeMode, THEME_STORAGE_KEY, type ThemeMode } from "@/lib/palette";
import { cn } from "@/lib/utils";

type Props = { toLight: string; toDark: string; className?: string };

const current = (): ThemeMode =>
  document.documentElement.getAttribute("data-palette") === "light" ? "light" : "dark";

/** Sun/moon switch in the navbar. Dark is the default; a light choice lasts for this visit only. */
export function ThemeToggle({ toLight, toDark, className }: Props) {
  const [mode, setMode] = useState<ThemeMode>("dark");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the mode is set before paint by themeScript; read it after mount
    setMode(current());
  }, []);

  const toggle = () => {
    const next: ThemeMode = current() === "light" ? "dark" : "light";
    applyThemeMode(next);
    setMode(next);
    try {
      sessionStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
  };

  const label = mode === "light" ? toDark : toLight;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full border border-bone/25 text-bone transition-colors hover:border-bone",
        className,
      )}
    >
      {mode === "light" ? <Moon aria-hidden className="size-4" /> : <Sun aria-hidden className="size-4" />}
    </button>
  );
}
