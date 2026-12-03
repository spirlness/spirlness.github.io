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

  test("browses blog tags and the article experience", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/blog/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Blog");
    const tags = page.getByRole("navigation", { name: "Tags" });
    await expect(tags.getByRole("link", { name: /#physics/ })).toBeVisible();
    await tags.getByRole("link", { name: /#physics/ }).click();
    await expectPath(page, "/blog/tag/physics/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("#physics");
    await expect(page.getByRole("heading", { level: 2, name: /Algorithmic Resilience/ })).toBeVisible();

    await page.getByRole("link", { name: /Algorithmic Resilience in Neural Physical Systems/ }).click();
    await expectPath(page, "/blog/algorithmic-resilience/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Algorithmic Resilience in Neural Physical Systems"
    );
    await expect(page.getByText(/\d+ min read/)).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "References" })).toBeVisible();
    await expect(page.getByRole("link", { name: "[1]", exact: true }).first()).toHaveAttribute(
      "href",
      "#ref-1"
    );
    await expectNoHorizontalOverflow(page);

    const toc = page.getByRole("navigation", { name: "Table of contents" });
    const noteButton = page.locator("summary").filter({ hasText: "Note" });
    const isWide = await page.evaluate(() => window.innerWidth >= 1400);

    if (isWide) {
      await expect(toc).toBeVisible();
      await expect(page.locator("aside").getByText(/Algorithmic Resilience is defined here/)).toBeVisible();
      await expect(noteButton).toBeHidden();
    } else {
      await expect(toc).toBeHidden();
      await expect(noteButton).toBeVisible();
      const inlineNote = noteButton.locator("xpath=..");
      await expect(inlineNote).toHaveJSProperty("open", false);
      await expect(inlineNote.getByText(/Algorithmic Resilience is defined here/)).toBeHidden();
      await noteButton.click();
      await expect(inlineNote).toHaveJSProperty("open", true);
      await expect(inlineNote.getByText(/Algorithmic Resilience is defined here/)).toBeVisible();
    }
  });

  test("opens a project detail page and follows internal links", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/projects/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
    await page.getByRole("link", { name: /Neural-Symbolic Physics/ }).click();
    await expectPath(page, "/projects/neural-symbolic-physics/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Neural-Symbolic Physics");
    await expect(page.getByRole("img", { name: "Neural-Symbolic Physics" })).toBeVisible();
    await expect(page.getByText("Deep Learning", { exact: true })).toBeVisible();

    await expect(page.getByRole("link", { name: "Code", exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Paper", exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: "All Projects" }).click();
    await expectPath(page, "/projects/");
    await page.getByRole("link", { name: /Algorithmic Resilience Benchmark/ }).click();
    await expectPath(page, "/projects/algorithmic-resilience-benchmark/");
    await expect(page.getByRole("link", { name: "Code", exact: true })).toHaveCount(0);
  });

  test("uses the BibTeX dialog and clipboard interaction", async ({ page }) => {
    await page.goto("/publications/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Publications");
    const publication = page
      .getByRole("heading", { level: 3, name: "Deep Learning for Physics Simulation" })
      .locator("..");
    const bibtexButton = publication.getByRole("button", { name: "BibTeX", exact: true });
    await expect(bibtexButton).toBeVisible();

    await page.keyboard.press("Tab");
    await bibtexButton.focus();
    await expect(bibtexButton).not.toHaveCSS("box-shadow", "none");
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "BibTeX" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-describedby");
    await expect(dialog.locator("pre")).toContainText("@article{li2024deep");
    const closeButton = dialog.getByRole("button", { name: "Close BibTeX dialog", exact: true });
    await expect(closeButton).toBeFocused();
    await expect(closeButton).not.toHaveCSS("box-shadow", "none");

    const announcement = dialog.getByRole("status");
    await expect(announcement).toBeEmpty();

    const copyButton = dialog.getByRole("button", { name: "Copy BibTeX citation to clipboard", exact: true });
    await expect(copyButton).toHaveAttribute("title", "Copy BibTeX to clipboard");
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("region", { name: "BibTeX citation" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(copyButton).toBeFocused();
    await expect(copyButton).not.toHaveCSS("box-shadow", "none");
    await page.keyboard.press("Enter");
    const copiedButton = dialog.getByRole("button", { name: "BibTeX citation copied to clipboard", exact: true });
    await expect(copiedButton).toBeVisible();
    await expect(copiedButton).toHaveAttribute("title", "Copied!");
    await expect(announcement).toHaveText("BibTeX citation copied to clipboard");

    await expect(copyButton).toBeVisible({ timeout: 5000 });
    await expect(copyButton).toHaveAttribute("title", "Copy BibTeX to clipboard");
    await expect(announcement).toBeEmpty();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(bibtexButton).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await expect(announcement).toBeEmpty();
    await expect(copyButton).toBeVisible();
    await closeButton.click();
    await expect(dialog).toBeHidden();
    await expect(bibtexButton).toBeFocused();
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

    // A top-level route and a nested one under it both light their section.
    const cases = [
      ["/publications/", "PUBLICATIONS"],
      ["/projects/neural-symbolic-physics/", "PROJECTS"],
      ["/blog/tag/physics/", "BLOG"],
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

  test("tracks the active section in the table of contents while scrolling", { tag: "@mobile" }, async ({
    page,
  }) => {
    await page.goto("/blog/algorithmic-resilience/");
    if (await page.getByRole("button", { name: "Contents", exact: true }).isVisible()) {
      await page.getByRole("button", { name: "Contents", exact: true }).click();
    }

    const toc = page.getByRole("navigation", { name: "Table of contents" });
    const current = toc.locator('a[aria-current="location"]');
    const scrollTo = async (fraction: number) => {
      await page.evaluate((f) => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo(0, max * f);
      }, fraction);
    };

    // The head of the page highlights the first section rather than nothing, and
    // the very bottom highlights the last one — the two dead zones the previous
    // IntersectionObserver band left unlit.
    await scrollTo(0);
    await expect(current).toHaveText("Introduction");

    await scrollTo(1);
    await expect(current).toHaveText("Acknowledgments");

    await scrollTo(0.5);
    await expect(current).not.toHaveText("Introduction");
  });
});
