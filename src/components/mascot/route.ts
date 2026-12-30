export type Point = { x: number; y: number };
type Surface = "rim" | "shelf" | "panel" | "tv" | "terminal" | "navigation" | "hide";
type Travel = "walk" | "jump" | "hide";
export type Spot = Point & {
  id: string;
  kind: Surface;
  weight: number;
  parent?: Spot;
  via: Travel;
  tv?: HTMLElement;
  canSleep?: boolean;
};
export type Graph = { width: number; home: Spot; spots: Map<string, Spot> };

// Keep references held by the running generator, but rebuild every edge.
export function updateGraph(graph: Graph, stage: HTMLElement) {
  const next = measureGraph(stage);
  const spots = new Map<string, Spot>();
  for (const point of next.spots.values()) {
    const old = graph.spots.get(point.id);
    const spot = old && old.tv === point.tv ? old : point;
    Object.assign(spot, point, {
      parent: point.parent && spots.get(point.parent.id),
      canSleep: point.canSleep,
    });
    spots.set(point.id, spot);
  }
  graph.width = next.width;
  graph.spots = spots;
}

// The graph is a tree. A hide edge connects two occluded entrances without
// drawing a trajectory through the furniture between them.
export function path(from: Spot, to: Spot) {
  function ancestors(node: Spot) {
    const chain = [node];
    while (node.parent) {
      node = node.parent;
      chain.push(node);
    }
    return chain;
  }
  const up = ancestors(from);
  const down = ancestors(to);
  while (up.length > 1 && down.length > 1 && up.at(-2) === down.at(-2)) {
    up.pop();
    down.pop();
  }
  const nodes = [...up, ...down.reverse().slice(1)];
  return nodes.slice(1).map((next, i) => ({
    from: nodes[i], to: next, via: nodes[i].parent === next ? nodes[i].via : next.via,
  }));
}

export function measureGraph(stage: HTMLElement): Graph {
  const box = stage.getBoundingClientRect();
  const width = box.width < 600 ? 84 : 96;
  const margin = Math.ceil(width * .4);
  const inset = Math.max(width / 2, box.width * .14);
  const home: Spot = { id: "home", kind: "rim", x: inset, y: 0, via: "hide", weight: 5 };
  const spots = new Map([[home.id, home]]);
  const get = (name: string) => stage.querySelector<HTMLElement>(`[data-glitch="${name}"]`);
  const active = get("shelf")?.querySelector('[aria-pressed="true"]');
  const blockers = Array.from(stage.querySelectorAll(
    'button:not([data-glitch="tv"]):not([data-mascot]), a, [data-glitch="label"], [data-glitch-screen], [data-glitch-caption] h2, [data-glitch-caption] p',
  ), el => ({ el, rect: el.getBoundingClientRect() })).filter(({ rect }) => rect.width);

  // Inputs are viewport coordinates. Save positions relative to the moving
  // view so normal document scrolling needs no per-frame coordinate updates.
  function add(id: string, kind: Surface, x: number, y: number, weight: number,
    parent = home, via: Travel = "hide", tv?: HTMLElement): Spot | undefined {
    const height = kind === "hide" ? 25 : Math.ceil(width * .52);
    const start = via === "hide" ? x : box.left + parent.x;
    const clearance = via === "jump" ? height + width * .32 : height;
    if (x < width / 2 || x > innerWidth - width / 2 || y < clearance || y > innerHeight - 18) return;
    const blocked = blockers.some(({ el, rect }) => {
      // Peek is clipped at the top of its own cover and ignores pointer events.
      if (id === "book" && el === active) return false;
      return rect.left < Math.max(start, x) + margin && rect.right > Math.min(start, x) - margin &&
        rect.top < y + 9 && rect.bottom > y - clearance;
    });
    if (blocked) return;
    const spot: Spot = { id, kind, x: x - box.left, y: y - box.top, weight, parent, via, tv };
    spots.set(id, spot);
    return spot;
  }

  add("rim", "rim", box.right - inset, box.top, 6, home, "walk");
  const header = document.querySelector('[data-glitch="header"]');
  const brand = header?.querySelector("a")?.getBoundingClientRect();
  const nav = header?.querySelector("nav")?.getBoundingClientRect();
  if (header && brand && nav && nav.left - brand.right > margin * 2 + 42) {
    const y = header.getBoundingClientRect().bottom;
    const logo = add("logo", "navigation", brand.right + margin, y, 1);
    if (logo) add("nav", "navigation", nav.left - margin, y, 1, logo, "walk");
  }

  const shelf = get("shelf");
  const rail = get("rail")?.getBoundingClientRect();
  const panel = get("panel")?.getBoundingClientRect();
  if (shelf && rail && panel) {
    const books = Array.from(shelf.querySelectorAll("button"), b => b.getBoundingClientRect());
    const cover = active?.querySelector("[data-glitch-cover]")?.getBoundingClientRect();
    if (cover && cover.left >= rail.left && cover.right <= rail.right) {
      add("book", "hide", cover.left + cover.width / 2, cover.top + 2, 3);
    }
    // Only the horizontal ledges alongside the boxes are walkable.
    for (const [i, book] of books.entries()) {
      const next = books[i + 1];
      if (next && next.left - book.right > 2 * margin) {
        add("gap-" + i, "hide", (book.right + next.left) / 2, rail.top, 2);
      }
    }
    for (const side of ["left", "right"] as const) {
      const sign = side === "left" ? 1 : -1;
      const limit = side === "left" ? books[0]?.left : books.at(-1)?.right;
      if (limit === undefined || (limit - rail[side]) * sign < 2 * margin + 40) continue;
      const outer = add(side, "shelf", rail[side] + sign * margin, rail.top, 1);
      if (outer) add(side + "-inner", "shelf", limit - sign * (margin + 8), rail.top, 3, outer, "walk");
    }
    const ledge = add("readout", "panel", panel.left + inset, panel.top, 2);
    if (ledge) add("readout-end", "panel", panel.right - inset, panel.top, 2, ledge, "walk");
    add("under", "hide", panel.left + panel.width / 2, panel.top, 3);
  }

  const book = get("notebook")?.getBoundingClientRect();
  if (book) add("notebook", "panel", book.left + book.width * .55, book.top, 3);

  const sets = stage.querySelectorAll<HTMLElement>('[data-glitch="tv"]');
  const firstTop = sets[0]?.getBoundingClientRect().top;
  const label = get("label")?.getBoundingClientRect();
  const toggle = stage.querySelector("[data-secret-switch]")?.getBoundingClientRect();
  let previous: Spot | undefined;
  for (const [i, tv] of sets.entries()) {
    const rect = tv.getBoundingClientRect();
    const screen = tv.querySelector("[data-glitch-screen]")!.getBoundingClientRect();
    if (rect.top - firstTop > 2) {
      // Lower rows have captions and playback controls immediately above.
      // Enter through a hiding place, never jump vertically through another TV.
      let spans = [[rect.left + margin, rect.right - margin]];
      for (const { rect: obstacle } of blockers) {
        if (obstacle.bottom <= rect.top - Math.ceil(width * .52) || obstacle.top >= rect.top + 9) continue;
        spans = spans.flatMap(([l, r]) => [
          [l, Math.min(r, obstacle.left - margin)],
          [Math.max(l, obstacle.right + margin), r],
        ]).filter(([l, r]) => r >= l);
      }
      const span = spans.sort(([a, b], [c, d]) => (d - c) - (b - a))[0];
      if (!span || screen.top - rect.top < 10) continue;
      const [l, r] = span;
      const canWalk = r - l >= 24;
      const seat = add("tv-" + i, "tv", canWalk ? l : (l + r) / 2, rect.top, canWalk ? 1 : 5, home, "hide", tv);
      if (seat) {
        seat.canSleep = screen.top - rect.top > width * .19;
        const end = canWalk && add("case-" + i, "tv", r, rect.top, 5, seat, "walk", tv);
        if (end) end.canSleep = seat.canSleep;
      }
      continue;
    }
    const x = Math.max(rect.left, label?.right ?? 0) + margin;
    const end = Math.min(rect.right, toggle?.left ?? rect.right) - margin;
    if (end - x < 24 || screen.top - rect.top < 10) continue;
    const link = previous && x - box.left - previous.x < width * 1.4 ? previous : undefined;
    if (link) {
      const gap = (rect.left + box.left + link.x + margin) / 2;
      add("tv-gap-" + i, "hide", gap, rect.top + 6, 2);
    }
    const start = add("tv-" + i, "tv", x, rect.top, 1, link, link ? "jump" : "hide", tv);
    previous = start && add("case-" + i, "tv", end, rect.top, 5, start, "walk", tv);
    // The hanging tail requires a little more bezel than a standing cat.
    if (screen.top - rect.top > width * .19) {
      if (start) start.canSleep = true;
      if (previous) previous.canSleep = true;
    }
  }
  const terminal = get("terminal")?.getBoundingClientRect();
  if (terminal) {
    const x = terminal.left + margin;
    const link = previous && x - box.left - previous.x < width * 1.4 ? previous : undefined;
    const start = add("terminal", "terminal", x, terminal.top, 2, link, link ? "jump" : "hide");
    if (start) add("terminal-seat", "terminal", terminal.left + terminal.width / 2, terminal.top, 6, start, "walk");
  }
  return { width, home, spots };
}
