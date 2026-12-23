"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import {
  applyTheme,
  readCurrentTheme,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  toggleTheme,
  type ThemeMode,
} from "@/lib/theme";

function subscribeTheme(onStoreChange: () => void) {
  const onThemeChange = () => onStoreChange();
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  const onMediaChange = (event: MediaQueryListEvent) => {
    try {
      if (!window.localStorage.getItem(THEME_STORAGE_KEY)) {
        applyTheme(event.matches ? "dark" : "light", false);
      }
    } catch {
      applyTheme(event.matches ? "dark" : "light", false);
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);
  media?.addEventListener?.("change", onMediaChange);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
    media?.removeEventListener?.("change", onMediaChange);
  };
}

export function ThemeToggle() {
  const theme = useSyncExternalStore<ThemeMode | null>(
    subscribeTheme,
    readCurrentTheme,
    () => null
  );

  const label =
    theme === "dark"
      ? "Switch to light theme"
      : theme === "light"
        ? "Switch to dark theme"
        : "Toggle color theme";

  return (
    <button
      type="button"
      onClick={() => toggleTheme()}
      aria-label={label}
      title={label}
      className="inline-flex size-9 items-center justify-center rounded-full border border-outline-subtle bg-surface-card text-ink-secondary transition-colors hover:border-outline-strong hover:bg-surface-low hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
    >
      <Sun className="theme-icon-sun size-4" aria-hidden="true" />
      <Moon className="theme-icon-moon size-4" aria-hidden="true" />
    </button>
  );
}
