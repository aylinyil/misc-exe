import { useSyncExternalStore } from "react";

const key = "misc-exe:glitch";
const threshold = 5;
let count = 0;
let nextInput = 0;
const listeners = new Set<() => void>();

function progress() {
  try {
    const saved = Number(sessionStorage.getItem(key));
    if (Number.isInteger(saved) && saved > count && saved <= threshold) count = saved;
  } catch { /* Per-page fallback when storage is disabled. */ }
  return count;
}

// Shared by both views, including during their animated handover.
export function acceptInteraction(onPoint: () => void) {
  const now = performance.now();
  if (now < nextInput) return false;
  nextInput = now + 900;
  if (progress() >= threshold) return true;
  count++;
  try {
    sessionStorage.setItem(key, String(count));
  } catch { /* Keep the in-memory counter. */ }
  onPoint();
  if (count === threshold) listeners.forEach(listener => listener());
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useUnlocked() {
  return useSyncExternalStore(subscribe, () => progress() >= threshold, () => false);
}
