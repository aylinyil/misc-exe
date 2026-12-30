import { sound } from "@/audio/sound";
import { interfere, paint, play } from "./animation";
import { respond, routine, type Activity, type Trigger } from "./behavior";
import { measureGraph, updateGraph, type Spot } from "./route";
import { acceptInteraction } from "./unlock";

type Labels = { wake: string; sleep: string; play: string; awake: string; meow: string };

export function attachResident(button: HTMLButtonElement, labels: Labels) {
  const stage = button.parentElement!;
  const sprite = button.firstElementChild as HTMLElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let graph = measureGraph(stage);
  let bed = graph.home;
  let current: Activity | undefined;
  let sequence: ReturnType<typeof routine> | undefined;
  let reply: ReturnType<typeof respond> | undefined;
  let queued: Spot | undefined;
  let swaying = false;
  let afterSway: Trigger | undefined;
  let deliberate = false;
  let stillAwake = false;
  let animationBlocked = false;
  let stop: ReturnType<typeof play> | undefined;
  let stopSignal: (() => void) | undefined;
  let pulse: Animation | undefined;
  let idleTimer = 0, tailTimer = 0, nearTimer = 0, purrTimer = 0, layoutFrame = 0;
  let nextCheck = 0, nextReaction = 0;

  function cancel() {
    stop?.();
    stop = undefined;
    stopSignal?.();
    stopSignal = undefined;
    clearTimeout(idleTimer);
    clearTimeout(tailTimer);
    clearTimeout(nearTimer);
    clearTimeout(purrTimer);
    current = undefined;
    sequence = undefined;
    reply = undefined;
    queued = undefined;
    swaying = false;
    afterSway = undefined;
    deliberate = false;
  }

  function controls() {
    const wakingOnApproach = !deliberate && current?.pose === "wake-up" && !current.settling;
    animationBlocked = afterSway === "click" || !!queued || !!reply || (!!current && !current.replyAt && !wakingOnApproach);
    const soundEnabled = sound.getEnabled();
    const label = stillAwake ? labels.sleep : sequence ? labels.play : labels.wake;
    button.setAttribute("aria-disabled", String(animationBlocked && !soundEnabled));
    button.setAttribute("aria-label", animationBlocked ? (soundEnabled ? labels.meow : labels.awake) : label);
  }

  function drawIdle() {
    button.dataset.spot = bed.id;
    button.dataset.pose = stillAwake ? "sit" : "sleep";
    button.style.transform = `translate3d(${Math.round(bed.x)}px, ${Math.round(bed.y)}px, 0)`;
    paint(sprite, stillAwake ? "sit" : "sleep", graph.width, bed.x > graph.home.x);
  }

  function idle(place: Spot) {
    cancel();
    bed = place;
    drawIdle();
    controls();
    if (button.hidden) return;
    if (!stillAwake) {
      purrTimer = window.setTimeout(() => {
        const bounds = button.getBoundingClientRect();
        if (bounds.top >= 0 && bounds.bottom <= innerHeight) void sound.play("cat-purr", .35);
      }, 6000);
    }
    if (reduced.matches) return;
    function sway() {
      swaying = true;
      stop = play(sprite, graph.width, { pose: "sleep", from: bed, left: bed.x > graph.home.x }, () => {
        swaying = false;
        if (afterSway) {
          begin(afterSway);
          return;
        }
        tailTimer = window.setTimeout(sway, 4000 + Math.random() * 6000);
      });
    }
    tailTimer = window.setTimeout(sway, 1800);
    idleTimer = window.setTimeout(() => {
      const bounds = button.getBoundingClientRect();
      if (bounds.top < 12 || bounds.bottom > innerHeight) idle(bed);
      else begin("auto");
    }, 20000 + Math.random() * 25000);
  }

  function acknowledge() {
    pulse = stage.querySelector("[data-glitch-led]")?.animate(
      [{ opacity: 0 }, { opacity: .9, offset: .24 }, { opacity: 0 }],
      { duration: 620, easing: "ease-out" },
    );
  }

  function advance(answered = false) {
    const next = (reply ?? sequence!).next(answered);
    if (next.done) {
      if (reply) {
        reply = undefined;
        advance(true);
        return;
      }
      if (graph.spots.get(next.value.id) === next.value) idle(next.value);
      else relocate(next.value);
      return;
    }
    const step = next.value;
    if (!valid(step)) {
      relocate(step.from);
      return;
    }
    if (step.conceal === "enter" && step.from.id === "book") {
      // The selected cover may have changed during the wake-up sequence.
      const cover = measureGraph(stage).spots.get("book");
      if (cover) Object.assign(step.from, { x: cover.x, y: cover.y });
    }
    current = step;
    button.dataset.spot = step.from.id;
    controls();
    stop = play(sprite, graph.width, step, () => {
      if (queued && (step.replyAt || step.pose === "wake-up")) {
        // Never cut a stride, blink or grooming sequence short to service a tap.
        reply = respond(queued, !!step.left, step.pose === "walk" || step.pose === "wake-up");
        queued = undefined;
      }
      advance();
    }, button);
  }

  function begin(trigger: Trigger) {
    if (swaying) {
      if (afterSway !== "click") afterSway = trigger;
      controls();
      return;
    }
    cancel();
    graph = measureGraph(stage);
    bed = graph.spots.get(bed.id) ?? graph.home;
    sequence = routine(graph, bed, trigger);
    deliberate = trigger === "click";
    advance();
  }

  function activate(event: MouseEvent) {
    if (button.hidden || button.getAttribute("aria-disabled") === "true") return;
    if (event.isTrusted && sound.getEnabled()) {
      sound.stop("cat-purr");
      void sound.play("cat-meow");
    }
    if (animationBlocked || !event.isTrusted || !acceptInteraction(acknowledge)) return;
    nextReaction = performance.now() + 15000;
    if (reduced.matches) {
      stillAwake = !stillAwake;
      idle(bed);
      if (bed.tv) stopSignal = interfere(bed.tv, true);
      return;
    }
    if (!current) {
      begin("click");
      return;
    }
    queued = current.replyAt ?? current.from;
    controls();
  }

  function nearby(event: PointerEvent) {
    const now = performance.now();
    if (event.pointerType !== "mouse" || event.buttons || button.hidden || reduced.matches ||
        sequence || afterSway || now < nextReaction || now < nextCheck) return;
    nextCheck = now + 140;
    const rect = button.getBoundingClientRect();
    if (Math.hypot(event.clientX - rect.x - rect.width / 2, event.clientY - rect.y - rect.height / 2) > 85) return;
    nextReaction = now + 18000;
    // Let a direct click win over a proximity reaction.
    if (Math.random() < .35) nearTimer = window.setTimeout(() => begin("near"), 450);
  }

  function preferredBed() {
    const sets = [...graph.spots.values()].filter(spot => spot.tv);
    return sets.find(spot => spot.canSleep) ?? sets[0] ?? graph.home;
  }

  function valid(step: Activity) {
    if (graph.spots.get(step.from.id) !== step.from) return false;
    const to = step.to;
    if (!to) return true;
    // Both endpoints can survive a grid reflow but lose their connecting edge.
    return graph.spots.get(to.id) === to &&
      ((to.parent === step.from && to.via === step.pose) ||
       (step.from.parent === to && step.from.via === step.pose));
  }

  function relocate(previous: Spot) {
    cancel();
    const target = [...graph.spots.values()].find(s => s.tv && s.tv === previous.tv && s.canSleep)
      ?? (previous.tv || reduced.matches ? preferredBed() : graph.home);
    if (reduced.matches) {
      idle(target);
      return;
    }
    // The old ledge vanished. Reappear through a safe edge instead of walking
    // through whatever now occupies its former coordinates.
    current = { from: target, pose: "peek", conceal: "enter", pauseAfter: 350 };
    button.dataset.spot = target.id;
    controls();
    stop = play(sprite, graph.width, current, () => idle(target), button);
  }

  function refresh() {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = 0;
    cancel();
    sound.stop("cat-purr");
    stillAwake = false;
    button.hidden = document.hidden || !!document.querySelector("dialog[open]");
    if (button.hidden) return;
    graph = measureGraph(stage);
    idle(reduced.matches ? preferredBed() : graph.home);
  }

  function reflow() {
    layoutFrame = 0;
    const hidden = document.hidden || !!document.querySelector("dialog[open]");
    if (hidden !== button.hidden) return refresh();
    if (hidden) return;
    updateGraph(graph, stage);
    if (current) {
      if (!valid(current)) return relocate(current.from);
      stop?.reflow(graph.width);
    } else {
      if (graph.spots.get(bed.id) !== bed || (reduced.matches && !bed.tv && preferredBed().tv)) {
        return relocate(bed);
      }
      if (swaying) stop?.reflow(graph.width);
      else drawIdle();
    }
  }

  function schedule() {
    if (!layoutFrame) layoutFrame = requestAnimationFrame(reflow);
  }

  const size = new ResizeObserver(schedule);
  size.observe(stage);
  const changes = new MutationObserver(records => {
    // Turning a box changes its cover anchor, not the pose of a cat resting
    // elsewhere. Every new excursion measures the selected cover afresh.
    const changed = records.some(record => {
      if (record.type === "attributes") {
        return record.attributeName === "open" || (button.dataset.spot === "book" &&
          record.target instanceof Element && !!record.target.closest('[data-glitch="shelf"]'));
      }
      return [...record.addedNodes, ...record.removedNodes].some(node => {
        if (!(node instanceof Element)) return false;
        if (node.matches("[data-secret-switch]")) return true;
        return node.matches("[data-glitch], dialog") || node.querySelector("[data-glitch], dialog");
      });
    });
    if (changed) schedule();
  });
  changes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "aria-pressed"] });
  const events = new AbortController();
  const options = { signal: events.signal };
  reduced.addEventListener("change", refresh, options);
  document.addEventListener("visibilitychange", refresh, options);
  window.addEventListener("resize", schedule, options);
  window.addEventListener("scrollend", schedule, options);
  window.addEventListener("pointermove", nearby, options);
  stage.addEventListener("scroll", schedule, { ...options, capture: true });
  button.addEventListener("click", activate, options);
  button.addEventListener("keydown", event => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
  }, options);
  const unsubscribeSound = sound.subscribe(controls);
  refresh();
  return () => {
    cancel();
    pulse?.cancel();
    unsubscribeSound();
    sound.stop("cat-purr");
    sound.stop("crt-glitch");
    cancelAnimationFrame(layoutFrame);
    events.abort();
    size.disconnect();
    changes.disconnect();
  };
}
