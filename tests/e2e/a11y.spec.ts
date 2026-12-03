import { expect, test } from "@playwright/test";
import { installVideoFixture } from "../fixtures/video-pages";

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
    await page.goto("/");
    const duration = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector('main a[href="/projects/"]')!).transitionDuration
    );
    expect(["0.01ms", "1e-05s"]).toContain(duration);
  });
});
