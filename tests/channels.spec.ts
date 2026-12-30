import { expect, test } from "@playwright/test";

test("the focused TV keeps its trailer and moves through the channels", async ({ page }) => {
  await page.goto("/#channels");
  const televisions = page.locator('[data-glitch="tv"]');
  await expect(televisions).toHaveCount(3);
  await expect(page.getByText("Beispielprojekte · Demo-Medien")).toHaveCount(0);
  await page.getByRole("button", { name: "Void Frontier – Projektdetails" }).click();

  const focus = page.locator("[data-channel-focus]");
  const dossier = focus.getByRole("complementary", { name: "Void Frontier" });
  const video = focus.locator("video");
  const playbackTime = () => video.evaluate((element: HTMLVideoElement) => element.currentTime);
  await expect(televisions).toHaveCount(1);
  await expect(dossier.getByText("Zwei Uhren, eine Frist")).toBeVisible();
  await expect(video).toHaveJSProperty("paused", false);
  await expect(video).toHaveJSProperty("muted", true);
  await expect.poll(playbackTime).toBeGreaterThan(0);
  await page.mouse.move(0, 0);
  await expect(video).toHaveJSProperty("paused", false);

  await focus.locator('[data-glitch-caption] button').click();
  await expect(video).toHaveJSProperty("paused", true);
  const pausedTime = await playbackTime();
  await televisions.first().click();
  await expect(video).toHaveJSProperty("paused", false);
  await expect.poll(playbackTime).toBeGreaterThan(pausedTime);
  await televisions.first().click();
  await expect(video).toHaveJSProperty("paused", true);

  const next = focus.getByRole("button", { name: "Nächster Kanal" });
  await next.click();
  await expect(focus.getByRole("heading", { name: "Kotoba Quest" })).toBeVisible();
  await expect(video.locator("source")).toHaveAttribute("src", "/assets/trailers/kotoba.webm");
  await expect(video).toHaveJSProperty("paused", false);
  await expect(next).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(focus.getByRole("heading", { name: "Void Frontier" })).toBeVisible();
  await expect(video.locator("source")).toHaveAttribute("src", "/assets/trailers/orbit-zero.webm");

  await page.keyboard.press("Escape");
  await expect(focus).toHaveCount(0);
  await expect(televisions).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Void Frontier – Projektdetails" })).toBeFocused();
});

test.describe("mobile channel focus", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });

  test("the dossier follows the TV and the close button returns to the gallery", async ({ page }) => {
    await page.goto("/#channels");
    await page.getByRole("button", { name: /Auf Englisch wechseln/ }).click();
    await expect(page.getByText("Sample projects · Demo media")).toHaveCount(0);
    await page.getByRole("button", { name: "Concert Journal – Project details" }).tap();

    const focus = page.locator("[data-channel-focus]");
    const tv = focus.locator('[data-glitch="tv"]');
    const dossier = focus.getByRole("complementary", { name: "Concert Journal" });
    await expect(focus.locator("video")).toHaveJSProperty("paused", false);
    const tvBox = await tv.boundingBox();
    const dossierBox = await dossier.boundingBox();
    expect(dossierBox!.y).toBeGreaterThan(tvBox!.y + tvBox!.height);
    await expect(dossier.getByText("Journal and ticket collection")).toBeVisible();
    await focus.getByRole("button", { name: "Previous channel" }).tap();
    await expect(focus.getByRole("heading", { name: "Kotoba Quest" })).toBeVisible();
    await focus.getByRole("button", { name: "Back to the TV gallery" }).tap();
    await expect(page.locator('[data-glitch="tv"]')).toHaveCount(3);
    await expect(page.getByRole("button", { name: "Kotoba Quest – Project details" })).toBeFocused();
  });
});
