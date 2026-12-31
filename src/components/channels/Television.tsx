"use client";

import Image from "next/image";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useState, type CSSProperties, type Ref } from "react";
import { attachTrailer } from "@/audio/sound";
import { messages } from "@/config/messages";
import { publicAsset } from "@/config/paths";
import { projectCategories, type Project } from "@/config/projects";
import type { Language } from "@/config/site";
import { HardwareButton, Led, Screw } from "@/components/ui/Hardware";
import hardware from "@/components/ui/Hardware.module.scss";
import styles from "./Channels.module.scss";

export type PreviewMode = "hover" | "manual";

export function Television({ language, project, playback, focused = false, buttonRef, onPlay, onPause, onOpen }: {
  language: Language;
  project: Project;
  playback?: PreviewMode;
  focused?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  onPlay: (mode: PreviewMode) => void;
  onPause: () => void;
  onOpen?: () => void;
}) {
  const [unavailable, setUnavailable] = useState(false);
  const reduce = useReducedMotion();
  const { tv, trailer } = project;
  const text = messages[language].channels;
  const playing = playback !== undefined;
  const playbackAction = playing ? text.pause : text.play;
  const canPlay = Boolean(trailer && !unavailable);
  const showVideo = canPlay && (focused || playing);
  const trailerRef = useCallback((video: HTMLVideoElement | null) => attachTrailer(video, playback === "manual"), [playback]);
  const toggle = playing ? onPause : () => onPlay("manual");

  return (
    <article className={styles.set} style={{ "--project-accent": project.accent } as CSSProperties}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.tv}
        data-glitch="tv"
        data-theme={tv.theme}
        data-custom={Boolean(tv.housing)}
        data-focused={focused || undefined}
        aria-label={project.name + " – " + (focused ? playbackAction : text.details)}
        disabled={focused && !canPlay}
        onClick={focused ? toggle : onOpen}
      >
        {tv.housing ? (
          <Image className={styles.housing} src={publicAsset(tv.housing.src)} alt="" fill sizes="(max-width: 640px) 90vw, 380px" />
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
          data-glitch-screen=""
          style={{ left: tv.screen.x + "%", top: tv.screen.y + "%", width: tv.screen.width + "%", height: tv.screen.height + "%" }}
          onPointerEnter={(event) => {
            if (!focused && event.pointerType === "mouse" && !reduce && canPlay) onPlay("hover");
          }}
          onPointerLeave={(event) => {
            if (!focused && event.pointerType === "mouse" && playback === "hover") onPause();
          }}
        >
          <Image src={publicAsset(project.preview.src)} alt="" fill sizes="(max-width: 640px) 76vw, 300px" style={{ objectPosition: project.preview.position }} />
          {showVideo && trailer && (
            <video
              className={styles.video}
              ref={playing ? trailerRef : undefined}
              loop
              muted
              playsInline
              preload={focused ? "metadata" : "none"}
              poster={focused ? publicAsset(project.preview.src) : undefined}
              aria-hidden="true"
              onError={() => { setUnavailable(true); onPause(); }}
            >
              <source
                src={publicAsset(trailer.src)}
                type={trailer.type}
                onError={() => { setUnavailable(true); onPause(); }}
              />
            </video>
          )}
          <span className={styles.noise} data-glitch-noise="" aria-hidden="true" />
          {tv.effects.scanlines && <span className={styles.scanlines} aria-hidden="true" />}
          {tv.effects.reflection && <span className={styles.reflection} aria-hidden="true" />}
          {tv.effects.overlay && <Image className={styles.overlay} src={publicAsset(tv.effects.overlay.src)} alt="" fill sizes="(max-width: 640px) 76vw, 300px" />}
          {(showVideo ? trailer?.placeholder : project.preview.placeholder) && (
            <span className={styles.demo}>DEMO</span>
          )}
        </span>
      </button>
      <div className={styles.caption} data-glitch-caption="">
        {!focused && <div><h2>{project.name}</h2><p>{projectCategories[project.category][language]}</p></div>}
        {canPlay ? (
          <HardwareButton
            aria-label={project.name + " – " + playbackAction}
            onClick={toggle}
          >
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            {focused && playbackAction}
          </HardwareButton>
        ) : focused && <p>{text.unavailable}</p>}
      </div>
      {!focused && project.googlePlayUrl && (
        <a className={`${hardware.button} mt-2`} href={project.googlePlayUrl}>Google Play <ArrowUpRight size={14} /></a>
      )}
    </article>
  );
}
