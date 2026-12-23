import { describe, expect, it } from "vitest";
import {
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  readCurrentTheme,
} from "../theme";

describe("theme utilities", () => {
  it("builds a self-contained init script referencing the storage key", () => {
    expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain("prefers-color-scheme: dark");
    expect(THEME_INIT_SCRIPT).toContain("dataset.theme");
  });

  it("defaults safely to light when document is unavailable (SSR)", () => {
    expect(readCurrentTheme()).toBe("light");
  });
});
