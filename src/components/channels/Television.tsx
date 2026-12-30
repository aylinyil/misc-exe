"use client";

import Image from "next/image";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useState, type CSSProperties, type MouseEvent } from "react";
import type { Project } from "@/config/projects";
import { HardwareButton, Led, Screw } from "@/components/ui/Hardware";
import hardware from "@/components/ui/Hardware.module.scss";
import styles from "./Channels.module.scss";

export function Television({ project, playing, selected, onPlay, onPause, onOpen }: {
  project: Project;
  playing: boolean;
  selected: boolean;
  onPlay: () => void;
  onPause: () => void;
  onOpen: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const [unavailable, setUnavailable] = useState(false);
  const reduce = useReducedMotion();
  const { tv, trailer } = project;

  return (
    <article className={styles.set} style={{ "--project-accent": project.accent } as CSSProperties}>
      <button
        type="button"
        className={styles.tv}
        data-theme={tv.theme}
        data-custom={Boolean(tv.housing)}
        aria-label={project.name + " – Projektdetails"}
        aria-expanded={selected}
        onClick={onOpen}
      >
        {tv.housing ? (
          <Image className={styles.housing} src={tv.housing.src} alt="" fill sizes="(max-width: 640px) 90vw, 380px" />
        ) : (
          <span className={styles.shell} aria-hidden="true">
            <Screw /><Screw />
            <span className={styles.controls}>
              <span className={styles.dial} />
              <span className={styles.speaker} />
              <Led />
            </span>
          </span>
        )}
        <span
          className={styles.screen}
          style={{ left: tv.screen.x + "%", top: tv.screen.y + "%", width: tv.screen.width + "%", height: tv.screen.height + "%" }}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse" && !reduce && trailer && !unavailable) onPlay();
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") onPause();
          }}
        >
          <Image src={project.preview.src} alt="" fill sizes="(max-width: 640px) 76vw, 300px" style={{ objectPosition: project.preview.position }} />
          {playing && trailer && !unavailable && (
            <video
              className={styles.video}
              autoPlay
              loop
              muted
              playsInline
              preload="none"
              aria-hidden="true"
              onError={() => { setUnavailable(true); onPause(); }}
            >
              <source
                src={trailer.src}
                type={trailer.type}
                onError={() => { setUnavailable(true); onPause(); }}
              />
            </video>
          )}
          {tv.effects.scanlines && <span className={styles.scanlines} aria-hidden="true" />}
          {tv.effects.reflection && <span className={styles.reflection} aria-hidden="true" />}
          {tv.effects.overlay && <Image className={styles.overlay} src={tv.effects.overlay.src} alt="" fill sizes="(max-width: 640px) 76vw, 300px" />}
          {(trailer?.placeholder || project.preview.placeholder) && <span className={styles.demo}>DEMO</span>}
        </span>
      </button>
      <div className={styles.caption}>
        <div><h2>{project.name}</h2><p>{project.category}</p></div>
        {trailer && !unavailable && (
          <HardwareButton
            aria-label={playing ? project.name + " – Vorschau pausieren" : project.name + " – Vorschau abspielen"}
            onClick={playing ? onPause : onPlay}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </HardwareButton>
        )}
      </div>
      {project.googlePlayUrl && (
        <a className={`${hardware.button} mt-2`} href={project.googlePlayUrl}>Google Play <ArrowUpRight size={14} /></a>
      )}
    </article>
  );
}
