import { expect, test } from "@playwright/test";
import { installVideoFixture } from "../fixtures/video-pages";

test("blog cards reveal read-more and highlight the title on keyboard focus", async ({ page }) => {
  await page.goto("/blog/");
  const card = page.locator("main article").first();
  const link = card.getByRole("link");
  const title = card.getByRole("heading", { level: 2 });
  const prompt = card.getByText("READ MORE");
  const originalColor = await title.evaluate(el => getComputedStyle(el).color);
  await expect(prompt).toHaveCSS("opacity", "0");

  await page.keyboard.press("Tab");
  await link.focus();
  await expect(link).toBeFocused();
  await expect(link).not.toHaveCSS("box-shadow", "none");
  await expect(title).not.toHaveCSS("color", originalColor);
  await expect(prompt).toHaveCSS("opacity", "1");
  await expect(link).not.toHaveAccessibleName(/→/);
});

for (const route of ["/blog/algorithmic-resilience/", "/blog/how-this-site-is-built/"]) {
  test(`adjacent post titles respond to keyboard focus on ${route}`, async ({ page }) => {
    await page.goto(route);
    const link = page.locator("footer").getByRole("link").first();
    const title = link.locator("span.font-medium");
    const originalColor = await title.evaluate(el => getComputedStyle(el).color);
    await page.keyboard.press("Tab");
    await link.focus();
    await expect(link).toBeFocused();
    await expect(title).not.toHaveCSS("color", originalColor);
  });
}

test("project cards show a visible ring through real Tab navigation", { tag: "@mobile" }, async ({ page, isMobile }) => {
  const width = isMobile ? 390 : 1440;
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/projects/");
  const cards = page.getByRole("link").filter({ has: page.getByRole("heading", { level: 2 }) });
  const count = await cards.count();
  test.skip(count === 0, "No projects to exercise");
  for (let index = 0; index < count; index++) {
    const card = cards.nth(index);
    const originalShadow = await card.evaluate(el => getComputedStyle(el).boxShadow);
    for (let tabs = 0; tabs < 30; tabs++) {
      await page.keyboard.press("Tab");
      if (await card.evaluate(el => el === document.activeElement)) break;
    }
    await expect(card).toBeFocused();
    expect(await card.evaluate(el => el.matches(":focus-visible"))).toBe(true);
    await expect(card).not.toHaveCSS("box-shadow", "none");
    await expect(card).not.toHaveCSS("box-shadow", originalShadow);
    expect(await card.evaluate(el => getComputedStyle(el).getPropertyValue("--tw-ring-offset-width").trim())).toBe("4px");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  const destination = await cards.last().getAttribute("href");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new URL(destination!, page.url()).href);
});

test("the project back link shows a keyboard focus ring", async ({ page }) => {
  await page.goto("/projects/");
  const projects = await page.getByRole("link").filter({ has: page.getByRole("heading", { level: 2 }) }).count();
  test.skip(projects === 0, "No projects to exercise");
  await page.getByRole("link").filter({ has: page.getByRole("heading", { level: 2 }) }).first().click();
  const backLink = page.getByRole("link", { name: "All Projects", exact: true });
  for (let tabs = 0; tabs < 20; tabs++) {
    await page.keyboard.press("Tab");
    if (await backLink.evaluate((link) => link === document.activeElement)) break;
  }
  await expect(backLink).toBeFocused();
  await expect(backLink).not.toHaveCSS("box-shadow", "none");
});

test.describe("skip link (S3)", () => {
  for (const width of [360, 1400]) {
    const tag = width === 360 ? "@mobile-only" : [];
    test(`Tab lands on skip link and activates to #main-content @ ${width}px`, { tag }, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const skip = page.getByRole("link", { name: /skip to (main )?content/i });
      await expect(skip).toBeAttached();
      await page.keyboard.press("Tab");
      await expect(skip).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator("#main-content")).toBeFocused();
    });
  }
});

test.describe("project media (S3)", () => {
  // The whole list card is one link, so its video must stay non-interactive
  // (controls nested in an anchor hijack activation); playback controls belong
  // to the detail page, which is not anchor-wrapped.
  test("card video is non-interactive and the detail video has controls", { tag: "@mobile" }, async ({
    page, isMobile,
  }) => {
    await installVideoFixture(page);
    await page.goto("/__fixtures__/video-card/");
    const cardVideo = page.locator("video").first();
    await expect(cardVideo).toBeVisible();
    await expect(cardVideo).not.toHaveAttribute("controls", "");
    await expect(cardVideo).not.toHaveAttribute("autoplay", "");

    const href = await cardVideo
      .locator("xpath=ancestor::a[1]")
      .getAttribute("href");
    expect(href).toBeTruthy();
    if (isMobile) await cardVideo.tap();
    else await cardVideo.click();
    await expect(page).toHaveURL(new URL(href!, page.url()).href);
    const detailVideo = page.locator("video").first();
    await expect(detailVideo).toHaveAttribute("controls", "");
    await expect(detailVideo).not.toHaveAttribute("autoplay", "");
    await expect.poll(() => detailVideo.evaluate(video => (video as HTMLVideoElement).readyState)).toBeGreaterThanOrEqual(1);
    await detailVideo.evaluate(video => (video as HTMLVideoElement).play());
    await expect.poll(() => detailVideo.evaluate(video => (video as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
    await detailVideo.evaluate(video => (video as HTMLVideoElement).pause());
    await expect(detailVideo).toHaveJSProperty("paused", true);
  });
});

test.describe("reduced motion (S3)", () => {
  test("kill-switch collapses CSS transitions", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/blog/");
    const duration = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector("main article h2")!).transitionDuration
    );
    expect(["0.01ms", "1e-05s"]).toContain(duration);
  });

  test("physics demo freezes a static frame", { tag: "@webkit" }, async ({ page, baseURL, isMobile }) => {
    // Scene readiness allows 30 seconds; screenshots and static comparison follow it.
    test.setTimeout(60000);
    const externalRequests: string[] = [];
    const pageErrors: string[] = [];
    const origin = new URL(baseURL!).origin;
    await page.route((url) => url.origin !== origin, async (route) => {
      externalRequests.push(route.request().url());
      await route.abort();
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/blog/algorithmic-resilience/");
    const start = page.getByRole("button", { name: "Start simulation", exact: true });
    // Time the asset request from activation, independent of navigation.
    const [environment] = await Promise.all([
      page.waitForResponse(
        (response) => new URL(response.url()).pathname === "/environments/potsdamer_platz_1k.hdr",
        { timeout: 30000 }
      ),
      isMobile ? start.tap({ timeout: 30000 }) : start.click({ timeout: 30000 }),
    ]);
    expect(environment.status()).toBe(200);
    await expect(page.getByRole("button", { name: "Pause simulation", exact: true })).toBeVisible({ timeout: 30000 });
    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible();
    const hasGL = await page.evaluate(() => {
      const c = document.querySelector("canvas");
      return !!c && !!(c.getContext("webgl2") || c.getContext("webgl"));
    });
    if (!hasGL) {
      test.skip(true, "WebGL unavailable in this browser");
    }
    await page.waitForTimeout(4000);
    const shot1 = await canvas.screenshot();
    await page.waitForTimeout(1200);
    const shot2 = await canvas.screenshot();
    expect(shot2.equals(shot1)).toBe(true);
    expect(externalRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
