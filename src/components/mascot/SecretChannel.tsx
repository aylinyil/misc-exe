"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { sound } from "@/audio/sound";
import { messages } from "@/config/messages";
import type { Language } from "@/config/site";
import { HardwareButton, Led, Screw } from "../ui/Hardware";
import { SoundSwitch } from "../ui/SoundSwitch";
import hardware from "../ui/Hardware.module.scss";
import { paint, play, preloadSprites, sequences, sheet, type Step } from "./animation";
import { useUnlocked } from "./unlock";
import styles from "./SecretChannel.module.scss";

const program: [Step["pose"], string, number, Step["settling"]?][] = [
  ["sleep", "ASLEEP", 3500], ["wake-up", "WAKING UP", 550],
  ["sit", "MONITORING", 350], ["yawn", "SLEEPY", 700],
  ["head-tilt", "INVESTIGATING", 1100], ["sit", "MONITORING", 450],
  ["paw-lick", "GROOMING", 220], ["face-clean", "GROOMING", 900],
  ["sit", "MONITORING", 450], ["wake-up", "RESTING", 350, "lower"],
  ["knead", "KNEADING", 500], ["loaf", "LOAFING", 1700],
  ["wake-up", "SLEEPY", 450, "curl"],
];

function Broadcast({ language, onClose }: { language: Language; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sprite = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState("ASLEEP");
  function close() {
    dialog.current?.close();
    onClose();
  }

  useEffect(() => {
    const element = dialog.current!;
    const screen = sprite.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let purrTimer = 0;
    let disposed = false;
    element.showModal();

    function tune(index: number) {
      stop?.();
      clearTimeout(purrTimer);
      if (disposed || document.hidden) return;
      const [pose, label, pauseAfter, settling] = program[index];
      setStatus(label);
      if (pose === "sleep") {
        purrTimer = window.setTimeout(() => { void sound.play("cat-purr", .5); }, 900);
      }
      if (preference.matches) paint(screen, "sleep", 210);
      else stop = play(screen, 210, { pose, from: { x: 0, y: 0 }, pauseAfter, settling },
        () => tune((index + 1) % program.length));
    }
    const start = () => tune(0);
    preloadSprites().then(() => {
      if (disposed) return;
      preference.addEventListener("change", start);
      document.addEventListener("visibilitychange", start);
      start();
    }, () => { if (!disposed) setStatus("OFFLINE"); });
    return () => {
      disposed = true;
      stop?.();
      clearTimeout(purrTimer);
      sound.stop("cat-purr");
      preference.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", start);
      element.close();
    };
  }, []);

  return (
    <dialog ref={dialog} className={`${hardware.dialog} ${styles.receiver}`}
      aria-labelledby="glitch-title" onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={styles.cabinet}>
        <header>
          <Screw /><h2 id="glitch-title">GLITCH.EXE</h2>
          <SoundSwitch language={language} />
          <HardwareButton aria-label={messages[language].glitch.close} onClick={close}><X size={16} /></HardwareButton>
        </header>
        <div className={styles.glass}>
          <div className={styles.perch} aria-hidden="true"><span ref={sprite} /></div>
          <div lang="en" className={styles.terminal}>
            <p>SYSTEM ADMIN: GLITCH</p>
            <p>STATUS: {status}</p>
            <p>PRODUCTIVITY: 0%</p>
            <p>CUTE LEVEL: 100%</p>
          </div>
        </div>
        <footer aria-hidden="true"><Screw /><i /><Led /><Screw /></footer>
      </div>
    </dialog>
  );
}

export function SecretChannel({ language }: { language: Language }) {
  const unlocked = useUnlocked();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  if (!unlocked) return null;
  const label = messages[language].glitch.channel;
  return (
    <>
      <HardwareButton ref={trigger} data-secret-switch="" className={styles.toggle} aria-label={label} title={label}
        aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span aria-hidden="true" style={{
          backgroundImage: `url("${sheet("peek")}")`,
          backgroundSize: sequences.peek.frameCount * 100 + "% 100%",
        }} />
      </HardwareButton>
      {open && <Broadcast language={language} onClose={() => {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }} />}
    </>
  );
}
