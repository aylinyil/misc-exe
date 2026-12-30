"use client";

import { useEffect, useRef } from "react";
import { messages } from "@/config/messages";
import type { Language } from "@/config/site";
import { preloadSprites } from "./animation";
import { attachResident } from "./resident";
import styles from "./GlitchMascot.module.scss";

export function GlitchMascot({ language }: { language: Language }) {
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = button.current!;
    let disposed = false;
    let detach: (() => void) | undefined;
    preloadSprites().then(() => {
      if (!disposed) detach = attachResident(element, messages[language].glitch);
    }, () => { /* Keep the optional mascot hidden if decoding fails. */ });
    return () => {
      disposed = true;
      detach?.();
      element.hidden = true;
    };
  }, [language]);

  return (
    <>
      <span className={styles.signal} data-glitch-led="" aria-hidden="true" />
      <button ref={button} type="button" className={styles.glitch} data-mascot="" hidden
        aria-label={messages[language].glitch.wake}>
        <span aria-hidden="true" />
      </button>
    </>
  );
}
