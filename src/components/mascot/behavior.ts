import type { Pose, Step } from "./animation";
import { path, type Graph, type Spot } from "./route";

function choose<T>(items: readonly T[], weight: (item: T) => number) {
  let ticket = Math.random() * items.reduce((sum, item) => sum + weight(item), 0);
  return items.find(item => (ticket -= weight(item)) < 0) ?? items[0];
}

export type Trigger = "click" | "near" | "auto";
export type Activity = Step & { from: Spot; to?: Spot; replyAt?: Spot };
// A true result from a yield means a queued interaction was just completed.
type Routine = Generator<Activity, Spot, boolean>;
const tvTapChance = .26;

function rest(from: Spot, pose: Pose, left: boolean, pauseAfter = 0): Activity {
  return { pose, from, left, pauseAfter };
}

function sit(from: Spot, left: boolean): Activity {
  return { ...rest(from, "sit", left, 450), replyAt: from };
}

function* travel(graph: Graph, origin: Spot, target: Spot): Generator<Activity, boolean, boolean> {
  let answeredOnTV = false;
  // Layout changes can replace the remaining route between two strides.
  let from = origin;
  while (from !== target) {
    // Let the resident pick a replacement if the destination disappeared.
    if (graph.spots.get(target.id) !== target) break;
    const [{ to, via }] = path(from, target);
    const left = to.x < from.x;
    if (via === "hide") {
      yield { pose: "peek", from, conceal: "exit", left, pauseAfter: 280 };
      yield { pose: "peek", from: to, conceal: "enter", left, pauseAfter: to.kind === "hide" ? 1400 : 350 };
    } else {
      const answered = yield { pose: via, from, to, left, replyAt: via === "walk" ? to : undefined };
      if (answered && to.tv) answeredOnTV = true;
    }
    from = to;
  }
  return answeredOnTV;
}

// A deliberate tap at a TV always gets the TV response, never a lottery.
export function* respond(place: Spot, left: boolean, standing = false): Routine {
  if (standing) yield rest(place, "sit", left);
  if (!place.tv) yield rest(place, "head-tilt", left, 1100);
  if (place.tv || Math.random() < .35) {
    yield { ...rest(place, "paw-swipe", left, 380), contact: place.tv };
  }
  yield sit(place, left);
  return place;
}

export function* routine(graph: Graph, origin: Spot, trigger: Trigger): Routine {
  const destinations = [...graph.spots.values()].filter(spot => spot !== origin);
  const target = choose(destinations, spot => spot.weight) ?? origin;
  const action = trigger === "near" || (origin.tv && trigger === "click") ? "react" : choose(
    ["tour", "groom", "loaf", "react"] as const,
    name => (trigger === "click"
      ? { tour: 6, groom: 1, loaf: 0, react: 3 }
      : { tour: 3, groom: 2, loaf: 3, react: 2 })[name],
  );

  const wakingLeft = origin.x > graph.home.x;
  const waking = rest(origin, "wake-up", wakingLeft, 550);
  // Service a tap during spontaneous waking before the cat can leave this set.
  if (origin.tv && trigger !== "click") waking.replyAt = origin;
  let tapped = yield waking;
  const touring = action === "tour" && target !== origin;
  const seat = touring ? target : origin;
  const left = touring ? target.x < origin.x : wakingLeft;
  if (touring) {
    if (Math.random() < .35) {
      if (yield sit(origin, wakingLeft)) tapped ||= !!origin.tv;
      yield rest(origin, "yawn", wakingLeft, 650);
    }
    yield rest(origin, "stretch", left, 420);
    if (yield* travel(graph, origin, seat)) tapped = true;
  }

  if (seat.kind !== "hide") {
    const answered = yield sit(seat, left);
    if (!answered && !tapped && (action === "react" || (seat.tv && Math.random() < tvTapChance))) {
      if (seat.tv && trigger === "near") yield rest(seat, "head-tilt", left, 1300);
      else yield* respond(seat, left);
    } else if (action === "groom" || (touring && !answered && Math.random() < .27)) {
      yield rest(seat, "paw-lick", left, 220);
      yield { ...rest(seat, "face-clean", left, 900), replyAt: seat };
      yield sit(seat, left);
    } else if (action === "loaf") {
      yield rest(seat, "yawn", left, 850);
    }
  }

  const bed = !touring || (seat.canSleep && Math.random() < .5) ? seat : graph.home;
  const bedLeft = bed.x > graph.home.x;
  if (bed !== seat) {
    yield* travel(graph, seat, bed);
    yield sit(bed, bedLeft);
  }
  yield { ...rest(bed, "wake-up", bedLeft, 350), settling: "lower" };
  if (Math.random() < .32) yield rest(bed, "knead", bedLeft, 500);
  yield rest(bed, "loaf", bedLeft, action === "loaf" ? 3200 : 650);
  yield { ...rest(bed, "wake-up", bedLeft, 450), settling: "curl" };
  return bed;
}
