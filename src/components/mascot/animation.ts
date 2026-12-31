import base from "../../../public/assets/mascot/glitch/manifest.json";
import expansion from "../../../public/assets/mascot/glitch/manifest-expansion.json";
import { sound } from "@/audio/sound";
import { publicAsset } from "@/config/paths";
import type { Point } from "./route";

export const sequences = { ...base.sequences, ...expansion.sequences };
export type Pose = keyof typeof sequences;
const facing: Partial<Record<Pose, string>> = { ...base.nativeDirection, ...expansion.nativeDirection };
const { frameSize, anchor, mirrorLeft } = base;
export const sheet = (pose: Pose) => publicAsset("/assets/mascot/glitch/" + sequences[pose].sheet);
const walkSpeed = .8;
let sprites: Promise<HTMLImageElement[]> | undefined;

export function preloadSprites() {
  sprites ??= Promise.all((Object.keys(sequences) as Pose[]).map(async pose => {
    const image = new Image();
    image.src = sheet(pose);
    await image.decode();
    return image;
  })).catch(error => {
    sprites = undefined;
    throw error;
  });
  return sprites;
}

export type Step = {
  pose: Pose;
  from: Point;
  to?: Point;
  left?: boolean;
  conceal?: "enter" | "exit";
  contact?: HTMLElement;
  pauseAfter?: number;
  settling?: "lower" | "curl";
};

export function paint(sprite: HTMLElement, pose: Pose, width: number, left = false) {
  const scale = width / frameSize.width;
  const nativeLeft = (facing[pose] ?? "left") === "left";
  Object.assign(sprite.style, {
    width: width + "px", height: frameSize.height * scale + "px",
    left: -anchor.x * scale + "px", top: -anchor.y * scale + "px",
    backgroundImage: `url("${sheet(pose)}")`,
    backgroundSize: `${width * sequences[pose].frameCount}px 100%`,
    backgroundPosition: "0px 0px", clipPath: "", translate: "",
    transform: mirrorLeft && left !== nativeLeft ? "scaleX(-1)" : "",
  });
  sprite.dataset.sequence = pose;
}

export function interfere(tv: HTMLElement, reduced = false) {
  const screen = tv.querySelector<HTMLElement>("[data-glitch-screen]");
  // Keep the screen's pointer boundary stationary, even at its very edge.
  const picture = screen?.querySelector("video") ?? screen?.querySelector("img");
  const timing = { duration: 700, easing: "ease-out" };
  const image = picture?.animate(reduced ? [
    { filter: "none" }, { filter: "contrast(1.16) saturate(.72)" }, { filter: "none" },
  ] : [
    { translate: "0", filter: "none" },
    { translate: "3.5px 0", filter: "contrast(1.14) saturate(.62)" },
    { translate: "-2.5px 0", filter: "contrast(1.08) saturate(.78)" },
    { translate: "1px 0", filter: "contrast(1.04) saturate(.9)" },
    { translate: "0", filter: "none" },
  ], timing);
  const noise = !reduced && screen?.querySelector("[data-glitch-noise]")?.animate([
    { opacity: 0, translate: "0 -26%" }, { opacity: .48, translate: "0 -8%" },
    { opacity: .32, translate: "0 15%" }, { opacity: 0, translate: "0 30%" },
  ], timing);
  void sound.play("crt-glitch");
  return () => {
    image?.cancel();
    if (noise) noise.cancel();
  };
}

// Both the workshop and the secret channel play one sequence at a time.
// Stationary poses wake only at frame boundaries, motion uses the display clock.
export function play(sprite: HTMLElement, width: number, step: Step, done: () => void, button?: HTMLElement) {
  const { pose, left, from, to = from, conceal } = step;
  if (step.contact) sound.prepare("crt-glitch");
  if (pose === "knead" || pose === "loaf") void sound.play("cat-purr", .3);
  if (pose === "walk" || (pose === "wake-up" && !step.settling)) sound.stop("cat-purr");
  const { durationMs: times, loop, frameCount } = sequences[pose];
  const cycle = times.reduce((sum, ms) => sum + ms, 0);
  const duration = pose === "walk" ? Math.abs(to.x - from.x) / width * 800 / walkSpeed
    : conceal === "exit" ? 480 : cycle;
  let frame = 0, timer = 0, index = -1;
  let interference: (() => void) | undefined;
  let progress = 0;
  // Sink the actual last pose below the ledge before peeking out elsewhere.
  if (conceal !== "exit") paint(sprite, pose, width, left);
  if (button) button.dataset.pose = pose;

  function finish() {
    if (step.pauseAfter) timer = window.setTimeout(done, step.pauseAfter);
    else done();
  }

  function setFrame(i: number) {
    if (i === index) return;
    index = i;
    sprite.style.backgroundPosition = -index * width + "px 0";
    // The paw reaches full extension in frame 03. Trigger on the same paint,
    // not on an independent timer that can drift in a throttled tab.
    if (pose === "paw-swipe" && i === 2 && step.contact) {
      interference = interfere(step.contact);
    }
  }

  function place(t: number) {
    progress = t;
    if (!button) return;
    let lift = 0;
    if (pose === "jump") {
      const flight = cycle - times[0] - times[frameCount - 1];
      t = Math.max(0, Math.min(1, (t * cycle - times[0]) / flight));
      lift = 4 * t * (1 - t) * width * .32;
    }
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t - lift;
    button.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    if (conceal) {
      // Submerge the head behind this edge before changing locations.
      const offset = (conceal === "exit" ? t * .55 : Math.max(0, 1 - t * 5) * .28) * width;
      sprite.style.translate = `0 ${offset}px`;
      sprite.style.clipPath = `inset(0 0 ${(frameSize.height - anchor.y) * width / frameSize.width + offset}px)`;
    }
  }

  if (pose === "walk" || pose === "jump" || conceal) {
    let last = performance.now(), elapsed = 0;
    function tick(now: number) {
      elapsed += Math.max(0, Math.min(now - last, 64));
      last = now;
      if (elapsed >= duration) {
        place(1);
        finish();
        return;
      }
      let time = elapsed * (pose === "walk" ? walkSpeed : 1);
      if (loop) time %= cycle;
      let i = 0;
      while (i < frameCount - 1 && time >= times[i]) time -= times[i++];
      if (conceal !== "exit") setFrame(i);
      place(elapsed / duration);
      frame = requestAnimationFrame(tick);
    }
    tick(last);
  } else {
    place(0);
    // Reverse the three wake-up drawings in two stages, with a quiet loaf
    // between lowering the shoulders and finally putting the head down.
    const order = step.settling === "lower" ? [2, 1] : step.settling === "curl" ? [0] : times.map((_, i) => i);
    function advance(cursor: number) {
      const i = order[cursor];
      setFrame(i);
      timer = window.setTimeout(cursor + 1 === order.length ? finish : () => advance(cursor + 1), times[i]);
    }
    advance(0);
  }
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    interference?.();
  }
  // Repaint the current frame at the new size without replaying frame events.
  function reflow(nextWidth: number) {
    if (width !== nextWidth && conceal !== "exit") {
      width = nextWidth;
      paint(sprite, pose, width, left);
      sprite.style.backgroundPosition = -index * width + "px 0";
    }
    place(progress);
  }
  return Object.assign(stop, { reflow });
}
