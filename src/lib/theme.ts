export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "spirlness-theme";
export const THEME_CHANGE_EVENT = "spirlness-theme-change";

/**
 * Runs synchronously before first paint to prevent a light/dark flash on load.
 * Falls back to the system preference when no explicit choice is stored.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(
  THEME_STORAGE_KEY
)};var s=localStorage.getItem(k);var t=s==="dark"||s==="light"?s:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){}})();`;

export function readCurrentTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function applyTheme(theme: ThemeMode, persist = true): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }
  window.dispatchEvent(
    new CustomEvent<ThemeMode>(THEME_CHANGE_EVENT, { detail: theme })
  );
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = readCurrentTheme() === "dark" ? "light" : "dark";
  applyTheme(next, true);
  return next;
}
