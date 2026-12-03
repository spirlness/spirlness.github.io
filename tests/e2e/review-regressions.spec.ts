import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Audit the page templates that remain when the content collections are empty.
for (const [route, mobile] of [
  ["/", true],
  ["/blog/", true],
  ["/projects/", true],
  ["/publications/", true],
] as const) {
  test(`accessible structure and contrast on ${route}`, { tag: mobile ? "@mobile" : [] }, async ({ page }) => {
    await page.goto(route);
    const main = page.getByRole("main");
    await expect(main).toHaveCount(1);
    await expect(main).toHaveAttribute("id", "main-content");
    const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "best-practice"]).analyze();
    expect(audit.violations).toEqual([]);
  });
}
