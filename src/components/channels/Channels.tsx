"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { messages } from "@/config/messages";
import { projectCategories, projects, type Project } from "@/config/projects";
import type { Language } from "@/config/site";
import { HardwareButton, Led, Screw } from "@/components/ui/Hardware";
import hardware from "@/components/ui/Hardware.module.scss";
import { Television } from "./Television";
import styles from "./Channels.module.scss";

const mobileQuery = "(max-width: 900px)";

function subscribeToMobile(callback: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

type DetailsProps = { language: Language; project: Project; onClose: () => void };

function Details({ language, project, onClose }: DetailsProps) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, [project.id]);
  const url = project.projectUrl ?? project.googlePlayUrl;
  const text = messages[language];

  return (
    <>
      <div className={styles.terminalBar}>
        <span className={hardware.label}><Led /> {text.channels.info}</span>
        <HardwareButton aria-label={text.channels.closeInfo} onClick={onClose}><X size={15} /></HardwareButton>
      </div>
      <div className={styles.terminalContent}>
        <span className={hardware.label}>{text.projectType[project.type]} / {projectCategories[project.category][language]}</span>
        <h2 id="project-info-title" ref={title} tabIndex={-1}>{project.name}</h2>
        <p>{project.description[language]}</p>
        <dl>
          <div><dt>{text.platform}</dt><dd>{project.platforms.join(", ")}</dd></div>
          <div><dt>{text.channels.status}</dt><dd>{text.channels.statusLabel[project.status]}</dd></div>
        </dl>
        {url && <a className={hardware.button} href={url}>{text.openProject} <ArrowUpRight size={15} /></a>}
      </div>
    </>
  );
}

function ProjectSheet({ language, project, onClose }: DetailsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { element?.close(); };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby="project-info-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <motion.div
        className={`${hardware.panel} ${styles.sheetContent}`}
        initial={{ y: reduce ? 0 : "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: reduce ? 0 : "100%", opacity: 0 }}
        transition={{ duration: reduce ? 0 : .24 }}
      >
        <Details language={language} project={project} onClose={onClose} />
      </motion.div>
    </dialog>
  );
}

export function Channels({ language }: { language: Language }) {
  const [preview, setPreview] = useState<string>();
  const [details, setDetails] = useState<Project>();
  const opener = useRef<HTMLButtonElement>(null);
  const mobile = useSyncExternalStore(subscribeToMobile, () => window.matchMedia(mobileQuery).matches, () => false);
  const reduce = useReducedMotion();
  const text = messages[language].channels;

  function closeDetails() {
    setDetails(undefined);
    if (!mobile) opener.current?.focus({ preventScroll: true });
  }

  function openDetails(project: Project, event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget;
    setPreview(undefined);
    setDetails(project);
  }

  return (
    <section className={`${hardware.panel} ${styles.gallery}`} aria-label={text.gallery}>
      <div className={styles.galleryHead}>
        <span className="flex items-center gap-3"><Screw /><span className={hardware.label}>{text.gallery}</span></span>
        <Screw />
      </div>
      <div className={styles.workbench} data-details={Boolean(details && !mobile)}>
        <div className={styles.grid}>
          {projects.map((project) => (
            <Television
              key={project.id}
              language={language}
              project={project}
              playing={preview === project.id}
              selected={details?.id === project.id}
              onPlay={() => setPreview(project.id)}
              onPause={() => setPreview((current) => current === project.id ? undefined : current)}
              onOpen={(event) => openDetails(project, event)}
            />
          ))}
        </div>
        <AnimatePresence>
          {details && !mobile && (
            <motion.aside
              key="terminal"
              className={styles.terminal}
              aria-labelledby="project-info-title"
              initial={{ opacity: 0, x: reduce ? 0 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduce ? 0 : 20 }}
              transition={{ duration: reduce ? 0 : .22 }}
              onKeyDown={(event) => { if (event.key === "Escape") closeDetails(); }}
            >
              <Details language={language} project={details} onClose={closeDetails} />
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence onExitComplete={() => { if (mobile && !details) opener.current?.focus({ preventScroll: true }); }}>
        {details && mobile && <ProjectSheet key="sheet" language={language} project={details} onClose={closeDetails} />}
      </AnimatePresence>
    </section>
  );
}
