import { expect, test, type Page } from "@playwright/test";

const cat = (page: Page) => page.locator("[data-mascot]");
const channel = (page: Page) => page.locator("[data-secret-switch]");
const count = (page: Page) => page.evaluate(() => Number(sessionStorage.getItem("misc-exe:glitch")));

async function open(page: Page, view = "channels") {
  await page.goto("/#" + view);
  await page.locator(view === "channels" ? "[data-glitch=tv]" : "[data-glitch=shelf]").first().waitFor();
  await cat(page).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

// Exercise the real resident, DOM layout and native input. Only the clock and
// the upcoming random choices are controlled in the long-running scenarios.
async function workshop(page: Page, view = "channels") {
  const start = Date.now();
  await page.clock.install({ time: new Date(start) });
  await open(page, view);
  await page.clock.pauseAt(new Date(start + 15000));
  await page.clock.runFor(400);
}

async function choices(page: Page, ...values: number[]) {
  await page.evaluate(queue => { Math.random = () => queue.shift() ?? .89; }, values);
}

// Native resize events are dispatched by the browser outside the test clock.
async function resize(page: Page, width: number, height: number) {
  const event = await page.evaluateHandle(() => ({
    ready: new Promise<void>(resolve => window.addEventListener("resize", () => resolve(), { once: true })),
  }));
  await page.setViewportSize({ width, height });
  await event.evaluate(e => e.ready);
  await page.clock.runFor(50);
}

async function until(page: Page, pose: string, seconds = 55) {
  for (let i = 0; i < seconds * 5; i++) {
    if (await cat(page).getAttribute("data-pose") === pose) return;
    await page.clock.runFor(200);
  }
  throw new Error("Missing pose " + pose + " at " + await cat(page).getAttribute("data-spot"));
}

// Observe calls at the moment of contact, including transient effects that
// would finish between assertions when advancing the browser clock.
async function monitor(page: Page) {
  return page.evaluateHandle(() => {
    const mascot = document.querySelector<HTMLElement>("[data-mascot]")!;
    let swipeStart = 0;
    const poses: string[] = [];
    new MutationObserver(() => {
      const pose = mascot.dataset.pose!;
      poses.push(pose);
      if (pose === "paw-swipe") swipeStart = Date.now();
    }).observe(mascot, { attributes: true, attributeFilter: ["data-pose"] });
    const hits: { spot?: string; frame: string; delay: number; theme?: string; duration?: number | string }[] = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options);
      if (this.matches("[data-glitch-screen] video, [data-glitch-screen] img")) {
        const duration = animation.effect?.getTiming().duration;
        hits.push({
          spot: mascot.dataset.spot, frame: (mascot.firstElementChild as HTMLElement).style.backgroundPositionX,
          delay: Date.now() - swipeStart, theme: this.closest<HTMLElement>("[data-theme]")?.dataset.theme,
          duration: typeof duration === "object" ? duration.toString() : duration,
        });
      }
      return animation;
    };
    return { hits, poses };
  });
}

test("TV response during a stride suppresses the extra automatic hit and keeps the trailer", async ({ page }) => {
  await workshop(page);
  const trace = await monitor(page);
  await page.locator("[data-glitch-caption] button").first().press("Enter");
  const video = await page.locator("video").elementHandle();
  await choices(page, .37, .1, .8, .1, .1, .1);
  await cat(page).press("Enter");
  await until(page, "walk");
  await resize(page, 1366, 900);
  await page.clock.runFor(100);
  await expect(cat(page)).toHaveAttribute("data-pose", "walk");
  await cat(page).press("Space");
  expect(await count(page)).toBe(2);
  await until(page, "sleep");
  expect((await trace.jsonValue()).hits).toEqual([
    { spot: "case-0", frame: "-192px", delay: 310, theme: "olive", duration: 700 },
  ]);
  expect(await video?.evaluate(v => v === document.querySelector("video"))).toBe(true);
  await expect(page.locator("[data-glitch=terminal]")).toHaveCount(0);
});

test("a spontaneous departure honours the original TV before leaving", async ({ page }) => {
  await workshop(page);
  const trace = await monitor(page);
  await choices(page, .28, .1, .8, .9, .9, .1, .9);
  await cat(page).press("Enter");
  await until(page, "wake-up");
  await until(page, "sleep");
  await expect(cat(page)).toHaveAttribute("data-spot", "tv-0");
  // Select a departure home, without a preliminary yawn.
  await page.evaluate(() => {
    Math.random = () => document.querySelector<HTMLElement>("[data-mascot]")?.dataset.pose === "wake-up" ? .89 : .1;
  });
  await until(page, "wake-up");
  await cat(page).press("Enter");
  await choices(page);
  await until(page, "sleep");
  const { hits, poses } = await trace.jsonValue();
  expect(hits).toHaveLength(1);
  expect(hits[0]).toMatchObject({ spot: "tv-0", theme: "olive", delay: 310 });
  expect(poses.lastIndexOf("stretch")).toBeGreaterThan(poses.indexOf("paw-swipe"));
  expect(await count(page)).toBe(2);
});

test("autonomous TV interaction and clicks while asleep never share unlock credit", async ({ page }) => {
  await workshop(page);
  const trace = await monitor(page);
  await choices(page, .64, .1, .8, .23, .1, .1);
  await cat(page).press("Enter");
  await until(page, "wake-up");
  await until(page, "sleep");
  await expect(cat(page)).toHaveAttribute("data-spot", "case-1");
  expect((await trace.jsonValue()).poses).toContain("jump");
  await cat(page).press("Space");
  await until(page, "wake-up");
  await until(page, "sleep");
  await until(page, "paw-swipe");
  await page.clock.runFor(360);
  const { hits } = await trace.jsonValue();
  expect(hits.map(hit => hit.theme)).toEqual(["burgundy", "burgundy", "burgundy"]);
  expect(await count(page)).toBe(2);
});

test("archive grooming survives layout updates and credit is immediate", async ({ page }) => {
  await workshop(page, "archive");
  const trace = await monitor(page);
  await choices(page, .45, .64);
  await cat(page).press("Enter");
  expect(await count(page)).toBe(1);
  await until(page, "paw-lick");
  await resize(page, 1400, 930);
  await until(page, "face-clean");
  await cat(page).press("Space");
  expect(await count(page)).toBe(2);
  await until(page, "sleep");
  expect((await trace.jsonValue()).poses).toContain("head-tilt");
});

test("the archive route still hides behind the cover and returns to rest", async ({ page }) => {
  await workshop(page, "archive");
  const trace = await monitor(page);
  await choices(page, .36, .1, .1, .1);
  await cat(page).press("Enter");
  await until(page, "peek");
  await page.clock.runFor(950);
  await expect(cat(page)).toHaveAttribute("data-spot", "book");
  await until(page, "sleep");
  const { poses } = await trace.jsonValue();
  expect(poses).toEqual(expect.arrayContaining(["yawn", "stretch", "peek", "knead", "loaf", "sleep"]));
  expect(poses.filter(pose => pose === "peek")).toHaveLength(4);
});

test.describe("touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("lower TV is reachable, does not cover playback and has a fallback", async ({ page }) => {
    await workshop(page);
    const trace = await monitor(page);
    await choices(page, .86, .1, .9, .1);
    await cat(page).tap({ force: true });
    await until(page, "sit");
    await expect(cat(page)).toHaveAttribute("data-spot", "case-1");
    const box = (await cat(page).boundingBox())!;
    const control = (await page.locator("[data-glitch-caption] button").first().boundingBox())!;
    expect(box.x + box.width).toBeLessThan(control.x);
    await cat(page).tap({ force: true });
    await until(page, "paw-swipe");
    await page.clock.runFor(400);
    expect((await trace.jsonValue()).hits[0]).toMatchObject({ spot: "case-1", frame: "-168px", theme: "burgundy" });
    await resize(page, 390, 570);
    await page.clock.runFor(3000);
    await expect(cat(page)).toHaveAttribute("data-spot", /^(tv|case)-0$/);
    expect(await count(page)).toBe(2);
  });

  test("reduced motion, tap cooldown, persistence, sound switch and closing the channel", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "archive");
    await cat(page).tap();
    await cat(page).tap();
    expect(await count(page)).toBe(1);
    await page.locator("nav a").last().tap();
    await page.locator("[data-glitch=tv]").first().waitFor();
    await expect(cat(page)).toHaveAttribute("data-spot", /^(tv|case)-0$/);
    for (let n = 2; n <= 5; n++) {
      if (n === 3) await page.locator("header [data-sound-switch]").first().tap();
      await page.waitForTimeout(950);
      await cat(page).tap();
      expect(await count(page)).toBe(n);
      await expect(channel(page)).toHaveCount(n === 5 ? 1 : 0);
      if (n === 2) {
        const frames = await page.locator("[data-glitch-screen] img").first().evaluate(image =>
          (image.getAnimations()[0].effect as KeyframeEffect).getKeyframes());
        expect(frames.some(f => String(f.filter).includes("contrast"))).toBe(true);
        expect(frames.every(f => !f.translate && !f.transform)).toBe(true);
        expect(await page.locator("[data-glitch-led]").evaluate(e => e.getAnimations().length)).toBe(1);
      }
    }
    await page.reload();
    await expect(channel(page)).toBeVisible();
    expect(await count(page)).toBe(5);
    const dialog = page.locator("dialog[open]");
    await expect(dialog).toHaveCount(0);
    for (const close of ["button", "Escape", "backdrop"]) {
      await channel(page).tap();
      await expect(dialog).toContainText("SYSTEM ADMIN: GLITCH");
      await expect(dialog).toContainText("STATUS: ASLEEP");
      await expect(cat(page)).toBeHidden();
      if (close === "button") await dialog.locator("button:not([data-sound-switch])").tap();
      else if (close === "Escape") await page.keyboard.press("Escape");
      else await page.touchscreen.tap(4, 4);
      await expect(dialog).toHaveCount(0);
      await expect(channel(page)).toBeFocused();
      await expect(cat(page)).toBeVisible();
    }
  });
});

test("the sound starts at paw contact, and muting stops it without cutting the effect", async ({ page }) => {
  await open(page);
  const sound = page.locator("header [data-sound-switch]").first();
  await sound.click();
  const audio = await page.evaluateHandle(() => {
    // Select the first TV. Leave frame scheduling, Web Audio and playback in real time.
    Math.random = () => .37;
    const log = { picture: 0, audio: 0, stopped: false, pose: "", frame: "" };
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.matches("[data-glitch-screen] img")) log.picture = performance.now();
      return animate.call(this, frames, options);
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const cat = document.querySelector<HTMLElement>("[data-mascot]")!;
      if (cat.dataset.pose === "paw-swipe" && this.buffer && this.buffer.duration < 1) {
        log.audio = performance.now();
        log.pose = cat.dataset.pose;
        log.frame = (cat.firstElementChild as HTMLElement).style.backgroundPositionX;
        this.addEventListener("ended", () => { log.stopped = true; });
      }
      return start.apply(this, args);
    };
    return log;
  });
  await cat(page).press("Enter");
  await page.locator('[data-pose=sit][data-spot=case-0]').waitFor({ timeout: 18000 });
  await cat(page).click();
  expect(await count(page)).toBe(2);
  await page.waitForFunction(log => log.audio > 0, audio, { timeout: 8000 });
  const result = await audio.jsonValue();
  expect(result.frame).toBe("-192px");
  expect(Math.abs(result.audio - result.picture)).toBeLessThan(80);
  await sound.click();
  await page.waitForFunction(log => log.stopped, audio);
  expect(await page.locator("[data-glitch-noise]").first().evaluate(e => e.getAnimations().length)).toBe(1);
});

test("normal animation accepts five inputs before sleep and the unlocked channel animates", async ({ page }) => {
  await workshop(page);
  await choices(page, .37, .1, .9, .9);
  await cat(page).press("Enter");
  await until(page, "walk");
  await cat(page).press("Space");
  expect(await count(page)).toBe(2);
  await until(page, "paw-swipe");
  await cat(page).press("Enter");
  expect(await count(page)).toBe(2);
  for (let i = 3; i <= 5; i++) {
    await until(page, "sleep");
    await choices(page, .4, .8);
    await cat(page).press("Enter");
    expect(await count(page)).toBe(i);
    await page.clock.runFor(250);
    await expect(channel(page)).toHaveCount(i === 5 ? 1 : 0);
    await until(page, "wake-up");
  }
  await channel(page).press("Enter");
  await page.clock.runFor(8500);
  await expect(page.locator("dialog[open]")).toContainText("STATUS: MONITORING");
  await page.keyboard.press("Escape");
  await page.clock.runFor(200);
  await expect(channel(page)).toBeFocused();
  await expect(cat(page)).toBeVisible();
});
