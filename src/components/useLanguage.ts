"use client";

import { useEffect, useSyncExternalStore } from "react";
import { site, type Language } from "@/config/site";

const storageKey = "misc-exe:language";
const changeEvent = "misc-exe:language-change";
let temporaryLanguage: Language | undefined;

function subscribe(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) callback();
  }

  window.addEventListener(changeEvent, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(changeEvent, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getLanguage(): Language {
  if (temporaryLanguage) return temporaryLanguage;

  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === "de" || saved === "en") return saved;
  } catch {
    // The per-page language switch is available with storage disabled.
  }
  return site.language;
}

function setLanguage(language: Language) {
  try {
    window.localStorage.setItem(storageKey, language);
    temporaryLanguage = undefined;
  } catch {
    temporaryLanguage = language;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, getLanguage, () => site.language);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return [language, setLanguage] as const;
}
