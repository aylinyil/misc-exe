"use client";

import { motion, useIsPresent, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Ref } from "react";
import { messages } from "@/config/messages";
import { projectCategories, projects, type Project } from "@/config/projects";
import type { Language } from "@/config/site";
import { HardwareButton, Led, Screw } from "@/components/ui/Hardware";
import hardware from "@/components/ui/Hardware.module.scss";
import { Television, type PreviewMode } from "./Television";
import { SecretChannel } from "../mascot/SecretChannel";
import styles from "./Channels.module.scss";

function Details({ language, project, titleRef }: {
  language: Language;
  project: Project;
  titleRef: Ref<HTMLHeadingElement>;
}) {
  const url = project.projectUrl ?? project.googlePlayUrl;
  const text = messages[language];
  const { channelDetails } = project;

  return (
    <>
      <div className={styles.terminalBar}>
        <span className={hardware.label}><Led /> {text.channels.info}</span>
      </div>
      <div className={styles.terminalContent}>
        <span className={hardware.label}>{text.projectType[project.type]} / {projectCategories[project.category][language]}</span>
        <h2 id="channel-project-title" ref={titleRef} tabIndex={-1}>{project.name}</h2>
        <p>{channelDetails?.overview[language] ?? project.description[language]}</p>
        <dl className={styles.terminalFacts}>
          <div><dt>{text.platform}</dt><dd>{project.platforms.join(", ")}</dd></div>
          <div><dt>{text.channels.status}</dt><dd>{text.channels.statusLabel[project.status]}</dd></div>
        </dl>
        {channelDetails && (
          <section className={styles.highlights}>
            <h3>{project.type === "game" ? text.channels.gameHighlights : text.channels.appHighlights}</h3>
            <dl>
              {channelDetails.highlights.map(({ title, description }) => (
                <div key={title.en}>
                  <dt>{title[language]}</dt>
                  <dd>{description[language]}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        {url && <a className={hardware.button} href={url}>{text.openProject} <ArrowUpRight size={15} /></a>}
      </div>
    </>
  );
}

export function Channels({ language }: { language: Language }) {
  const [preview, setPreview] = useState<{ id: string; mode: PreviewMode }>();
  const [focused, setFocused] = useState<{ index: number; paused: boolean }>();
  const gallery = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const tvColumn = useRef<HTMLDivElement>(null);
  const galleryButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const returnFocus = useRef<number | null>(null);
  const reduce = useReducedMotion();
  const isPresent = useIsPresent();
  const text = messages[language].channels;
  const isFocused = focused !== undefined;
  const project = focused && projects[focused.index];

  function openChannel(index: number) {
    setPreview(undefined);
    setFocused({ index, paused: false });
  }

  const closeChannel = useCallback(() => {
    if (!focused) return;
    returnFocus.current = focused.index;
    setFocused(undefined);
  }, [focused]);

  const step = useCallback((direction: number) => {
    // The incoming television replaces the old controls. Keep keyboard focus in
    // the dossier if the user was on a playback control when changing channels.
    if (tvColumn.current?.contains(document.activeElement)) {
      title.current?.focus({ preventScroll: true });
    }
    setFocused(current => current && {
      index: (current.index + direction + projects.length) % projects.length,
      paused: false,
    });
  }, []);

  function setPaused(paused: boolean) {
    setFocused(current => current && { ...current, paused });
  }

  useLayoutEffect(() => {
    if (isFocused) {
      title.current?.focus({ preventScroll: true });
    } else if (returnFocus.current !== null) {
      galleryButtons.current[returnFocus.current]?.focus();
      returnFocus.current = null;
    }
  }, [isFocused]);

  useEffect(() => {
    const panel = gallery.current;
    if (project && panel && panel.getBoundingClientRect().top < 0) {
      panel.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [project]);

  useEffect(() => {
    if (!isPresent || !isFocused) return;

    function handleKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (document.querySelector("dialog[open]")) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeChannel();
        return;
      }

      if (projects.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      const { target } = event;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [role='textbox'], [role='combobox']"))) return;
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [closeChannel, isFocused, isPresent, step]);

  if (focused && project) {
    return (
      <section ref={gallery} className={`${hardware.panel} ${styles.gallery}`} data-channel-focus="" aria-label={text.title}>
        <div className={`${styles.galleryHead} ${styles.focusHead}`}>
          <div className={styles.channelReadout} aria-live="polite">
            <span className={hardware.label}>{text.channel}</span>
            <span className={styles.channelNumber}>{project.id} <span>/</span> {String(projects.length).padStart(2, "0")}</span>
            <span className="sr-only">{project.name}</span>
          </div>
          <div className={styles.channelControls}>
            <HardwareButton aria-label={text.previous} title={text.previous} disabled={projects.length < 2} onClick={() => step(-1)}>
              <ChevronLeft size={17} aria-hidden="true" />
            </HardwareButton>
            <HardwareButton aria-label={text.next} title={text.next} disabled={projects.length < 2} onClick={() => step(1)}>
              <ChevronRight size={17} aria-hidden="true" />
            </HardwareButton>
            <HardwareButton aria-label={text.closeInfo} title={text.closeInfo} onClick={closeChannel}>
              <X size={17} aria-hidden="true" />
            </HardwareButton>
          </div>
        </div>
        <div className={`${styles.workbench} ${styles.focusWorkbench}`}>
          <motion.div
            ref={tvColumn}
            className={styles.focusTv}
            initial={{ opacity: 0, x: reduce ? 0 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduce ? 0 : .24 }}
          >
            <Television
              key={project.id}
              language={language}
              project={project}
              focused
              playback={isPresent && !focused.paused ? "manual" : undefined}
              onPlay={() => setPaused(false)}
              onPause={() => setPaused(true)}
            />
          </motion.div>
          <motion.aside
            className={styles.terminal}
            data-glitch="terminal"
            aria-labelledby="channel-project-title"
            initial={{ opacity: 0, x: reduce ? 0 : 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduce ? 0 : .24, delay: reduce ? 0 : .05 }}
          >
            <Details language={language} project={project} titleRef={title} />
          </motion.aside>
        </div>
      </section>
    );
  }

  return (
    <>
      <section ref={gallery} className={`${hardware.panel} ${styles.gallery}`} aria-label={text.gallery}>
        <div className={styles.galleryHead}>
          <span className="flex items-center gap-3" data-glitch="label"><Screw /><span className={hardware.label}>{text.gallery}</span></span>
          <div className="flex items-center gap-3"><SecretChannel language={language} /><Screw /></div>
        </div>
        <div className={styles.workbench}>
          <div className={styles.grid}>
            {projects.map((item, index) => (
              <Television
                key={item.id}
                language={language}
                project={item}
                playback={isPresent && preview?.id === item.id ? preview.mode : undefined}
                buttonRef={button => { galleryButtons.current[index] = button; }}
                onPlay={mode => setPreview(current =>
                  current?.id === item.id && current.mode === "manual" ? current : { id: item.id, mode })}
                onPause={() => setPreview(current => current?.id === item.id ? undefined : current)}
                onOpen={() => openChannel(index)}
              />
            ))}
          </div>
        </div>
      </section>
      <p className={hardware.hint}>{text.hint}</p>
    </>
  );
}
