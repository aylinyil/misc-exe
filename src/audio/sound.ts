import manifest from "../../public/assets/audio/sfx/manifest.json";
import { publicAsset } from "@/config/paths";

type Sound = keyof typeof manifest.sounds;
type Channel = "ambient" | "meow" | "controls";
type Voice = { name: Sound; dispose?: () => void };
const policy: Record<Sound, { cooldown: number; priority: number; channel: Channel }> = {
  "cat-purr": { cooldown: 22000, priority: 1, channel: "ambient" },
  "cat-meow": { cooldown: 2000, priority: 1, channel: "meow" },
  "crt-power-on": { cooldown: 5000, priority: 2, channel: "ambient" },
  "mechanical-click": { cooldown: 0, priority: 1, channel: "controls" },
  "crt-glitch": { cooldown: 750, priority: 3, channel: "ambient" },
};

const storageKey = "misc-exe:sound";
const listeners = new Set<() => void>();
const buffers = new Map<Sound, Promise<AudioBuffer>>();
const lastStart = new Map<Sound, number>();
const voices = new Set<Voice>();
let enabled = manifest.defaultEnabled;
let activated = false;
let context: AudioContext | undefined;
let resuming: Promise<void> | undefined;
let requests: AbortController | undefined;
let trailer: { video: HTMLVideoElement; allowSound: boolean } | undefined;

function stopVoice(voice: Voice) {
  voices.delete(voice);
  voice.dispose?.();
}

function stop(name?: Sound) {
  for (const voice of voices) {
    if (!name || voice.name === name) stopVoice(voice);
  }
}

function load(name: Sound, ctx: AudioContext) {
  const cached = buffers.get(name);
  if (cached) return cached;
  const task = fetch(publicAsset(manifest.basePath + manifest.sounds[name].src), { signal: requests?.signal })
    .then(response => {
      if (!response.ok) throw new Error(response.statusText);
      return response.arrayBuffer();
    })
    .then(bytes => ctx.decodeAudioData(bytes))
    .catch(error => {
      if (ctx === context) buffers.delete(name);
      throw error;
    });
  buffers.set(name, task);
  return task;
}

function prepare(name: Sound) {
  if (enabled && context && !document.hidden) void load(name, context).catch(() => {});
}

// Reserve voices while loading so mute and ambient priority also apply to pending sounds.
async function play(name: Sound, chance = 1) {
  const ctx = context;
  if (!enabled || !ctx || document.hidden) return;
  if (name === "cat-purr" && ((trailer && !trailer.video.muted) ||
      [...voices].some(voice => voice.name === "cat-meow"))) return;
  const { channel, cooldown, priority } = policy[name];
  const active = channel === "controls" ? undefined : [...voices].find(voice => policy[voice.name].channel === channel);
  if (active && policy[active.name].priority >= priority) return;
  const now = performance.now();
  if (now - (lastStart.get(name) ?? -Infinity) < cooldown) return;
  if (chance < 1 && Math.random() >= chance) return;

  if (active) stopVoice(active);
  const voice: Voice = { name };
  voices.add(voice);
  try {
    const [buffer] = await Promise.all([load(name, ctx), resuming]);
    if (!voices.has(voice)) return;
    if (ctx.state !== "running" || (channel === "ambient" && performance.now() - now > 500)) {
      stopVoice(voice);
      return;
    }
    const settings = manifest.sounds[name];
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = settings.loop;
    gain.gain.value = settings.gain;
    source.connect(gain).connect(ctx.destination);
    source.start();
    voice.dispose = () => {
      source.onended = null;
      source.disconnect();
      gain.disconnect();
      source.stop();
    };
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      voices.delete(voice);
    };
    lastStart.set(name, performance.now());
  } catch {
    // A missing file or blocked audio API must never interrupt the UI.
    if (voices.has(voice)) stopVoice(voice);
  }
}

function syncTrailer(start = false) {
  if (!trailer) return;
  const { video, allowSound } = trailer;
  const mute = !allowSound || !enabled || !activated || document.hidden;
  if (video.muted === mute && !start) return;
  video.muted = mute;
  if (!mute) stop("cat-purr");
  if (start || !mute) {
    void video.play().catch((error: DOMException) => {
      if (error.name !== "NotAllowedError" || video !== trailer?.video || video.muted || mute) return;
      // Some browsers allow inline video but reject audible autoplay.
      video.muted = true;
      void video.play().catch(() => {});
    });
  }
}

export function attachTrailer(video: HTMLVideoElement | null, allowSound: boolean) {
  if (!video) return;
  trailer = { video, allowSound };
  const started = () => {
    if (trailer?.video === video && !video.muted) void play("crt-power-on", .4);
  };
  video.addEventListener("playing", started, { once: true });
  syncTrailer(true);
  return () => {
    video.removeEventListener("playing", started);
    video.muted = true;
    video.pause();
    if (trailer?.video === video) {
      trailer = undefined;
      stop("crt-power-on");
    }
  };
}

// A stored preference is not a browser playback permission.
function activate() {
  if (!enabled || document.hidden) return;
  activated = true;
  try {
    const ctx = context ??= new AudioContext();
    if (ctx.state !== "running") {
      const pending = ctx.resume().catch(() => {}).finally(() => {
        if (resuming === pending) resuming = undefined;
      });
      resuming = pending;
    }
    prepare("mechanical-click");
    prepare("cat-meow");
  } catch { /* Native trailer playback remains available. */ }
  syncTrailer();
}

function setEnabled(value: boolean) {
  enabled = value;
  if (!enabled) {
    stop();
    syncTrailer();
  }
  listeners.forEach(listener => listener());
}

function toggle() {
  setEnabled(!enabled);
  try { localStorage.setItem(storageKey, String(enabled)); } catch { /* In-memory fallback. */ }
  if (enabled) {
    activate();
    void play("mechanical-click");
  }
}

// HardwareButton and the custom-styled controls use native click events, including keyboard activation.
function controlClick(event: MouseEvent) {
  if (!event.isTrusted || !(event.target instanceof Element) || event.target.closest("[data-sound-switch]")) return;
  activate();
  const control = event.target.closest("button, a[href]");
  if (control && !control.matches(":disabled, [data-mascot]") && !control.closest('[aria-disabled="true"]')) {
    void play("mechanical-click");
  }
}

function subscribe(listener: () => void) {
  if (!listeners.size) {
    try { enabled = localStorage.getItem(storageKey) === "true"; } catch { /* Use the default. */ }
    requests = new AbortController();
    const options = { signal: requests.signal, capture: true };
    const gesture = (event: Event) => {
      if (event.isTrusted && !(event.target instanceof Element && event.target.closest("[data-sound-switch]"))) activate();
    };
    document.addEventListener("click", controlClick, options);
    document.addEventListener("keydown", gesture, options);
    document.addEventListener("change", event => {
      if (event.isTrusted && event.target instanceof HTMLSelectElement && !event.target.matches(":disabled, [aria-disabled='true']")) {
        activate();
        void play("mechanical-click");
      }
    }, options);
    window.addEventListener("storage", event => {
      if (event.key === storageKey || event.key === null) {
        setEnabled(event.newValue === "true");
        syncTrailer();
      }
    }, options);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      syncTrailer();
    }, options);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    requests?.abort();
    stop();
    activated = false;
    syncTrailer();
    buffers.clear();
    lastStart.clear();
    void context?.close().catch(() => {});
    context = undefined;
    resuming = undefined;
  };
}

export const sound = {
  play, stop, prepare, toggle, subscribe,
  getEnabled: () => enabled,
  getDefault: () => manifest.defaultEnabled,
};
