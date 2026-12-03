import { expect, test, type Page } from "@playwright/test";

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: Math.max(
      document.documentElement.scrollWidth,
      document.body?.scrollWidth ?? 0
    ),
  }));

  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
}

async function expectPath(page: Page, pathname: string) {
  await expect.poll(() => new URL(page.url()).pathname).toBe(pathname);
}

/** The links live behind a disclosure below the md breakpoint. */
async function openNavigationMenuIfCollapsed(page: Page) {
  const menuButton = page.getByRole("button", { name: "Open navigation menu" });
  if (await menuButton.isVisible()) await menuButton.click();
}

test.describe("academic site pages", () => {
  test("home external links have one decorative indicator", async ({ page }) => {
    await page.goto("/");
    const links = page.locator('main a[target="_blank"]');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      await expect(link.locator("svg.lucide-external-link")).toHaveCount(1);
      await expect(link.locator("svg.lucide-external-link")).toHaveAttribute("aria-hidden", "true");
      await expect(link).toHaveAccessibleDescription("Opens in a new tab.");
    }
    await expectNoHorizontalOverflow(page);
  });

  test("renders the home page and navigates primary sections", { tag: "@mobile" }, async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Li Fuying/);
    await expect(
      page.getByRole("heading", { level: 1 })
    ).toContainText("Physics, Intelligence");
    await expectNoHorizontalOverflow(page);

    const sections = [
      ["PROJECTS", "/projects/", "Projects"],
      ["PUBLICATIONS", "/publications/", "Publications"],
      ["BLOG", "/blog/", "Blog"],
      ["HOME", "/", "Physics, Intelligence"],
    ] as const;

    for (const [label, pathname, heading] of sections) {
      await openNavigationMenuIfCollapsed(page);
      await page.getByRole("navigation").first().getByRole("link", { name: label, exact: true }).click();
      await expectPath(page, pathname);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
      await expectNoHorizontalOverflow(page);
    }
  });

  test("shows the empty blog state", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/blog/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Blog");
    await expect(page.getByText("No posts found yet. Check back soon!")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("shows the empty projects state", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/projects/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
    await expect(page.getByText("No projects found yet. Check back soon!")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("shows the empty publications state", async ({ page }) => {
    await page.goto("/publications/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Publications");
    await expect(page.getByText("No publications found yet. Check back soon!")).toBeVisible();
  });

  test("renders the custom 404 page and returns home", async ({ page }) => {
    const response = await page.goto("/does-not-exist/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
    await page.getByRole("link", { name: /Back to Li Fuying/ }).click();
    await expectPath(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Physics, Intelligence");
  });

  test("mobile navigation opens, closes with Escape, and follows links", { tag: "@mobile-only" }, async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Open navigation menu" });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("link", { name: "PROJECTS", exact: true })).toBeHidden();

    await menu.click();
    await expect(page.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    const projects = page.getByRole("link", { name: "PROJECTS", exact: true });
    await expect(projects).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeFocused();

    await menu.click();
    await projects.click();
    await expectPath(page, "/projects/");
    await expect(page.getByRole("button", { name: "Open navigation menu" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
    await expectNoHorizontalOverflow(page);
  });

  test("marks the current section in the primary nav", { tag: "@mobile" }, async ({ page }) => {
    const nav = page.getByRole("navigation").first();

    // Both top-level sections light their nav item.
    const cases = [
      ["/publications/", "PUBLICATIONS"],
      ["/blog/", "BLOG"],
    ] as const;

    for (const [pathname, label] of cases) {
      await page.goto(pathname);
      await openNavigationMenuIfCollapsed(page);
      await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute(
        "aria-current",
        "page"
      );
      // Exactly one section is current at a time.
      await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
    }
  });
});
