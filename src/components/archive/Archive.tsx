"use client";

import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useIsPresent, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import { messages } from "@/config/messages";
import { projectCategories, type Project } from "@/config/projects";
import type { Language } from "@/config/site";
import { HardwareButton, Led, Screw } from "@/components/ui/Hardware";
import hardware from "@/components/ui/Hardware.module.scss";
import { ProjectBox } from "./ProjectBox";
import styles from "./Archive.module.scss";

export function Archive({ language, projects, selected, onSelect }: {
  language: Language;
  projects: readonly Project[];
  selected: number;
  onSelect: (slug: string) => void;
}) {
  const project = projects[selected];
  const text = messages[language];
  const canBrowse = projects.length > 1;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const shelf = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const isPresent = useIsPresent();

  useEffect(() => {
    const viewport = shelf.current;
    const button = buttons.current[selected];
    if (!viewport || !button || viewport.scrollWidth <= viewport.clientWidth) return;

    const viewportBounds = viewport.getBoundingClientRect();
    const bounds = button.getBoundingClientRect();
    viewport.scrollTo({
      left: viewport.scrollLeft + bounds.left + bounds.width / 2 - viewportBounds.left - viewport.clientWidth / 2,
      behavior: reduce ? "instant" : "smooth",
    });
  }, [projects, selected, reduce]);

  const step = useCallback((direction: number, focus = false) => {
    if (!canBrowse) return;
    const index = (selected + direction + projects.length) % projects.length;
    onSelect(projects[index].slug);
    if (focus) buttons.current[index]?.focus({ preventScroll: true });
  }, [canBrowse, projects, selected, onSelect]);

  useEffect(() => {
    if (!isPresent || !canBrowse) return;

    function handleArrowKey(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const { target } = event;
      if (document.querySelector("dialog[open]")) return;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']"))) return;

      event.preventDefault();
      const packHasFocus = buttons.current.some((button) => button === target);
      step(event.key === "ArrowRight" ? 1 : -1, packHasFocus);
    }

    window.addEventListener("keydown", handleArrowKey);
    return () => window.removeEventListener("keydown", handleArrowKey);
  }, [isPresent, canBrowse, step]);

  const url = project.projectUrl ?? project.googlePlayUrl;
  return (
    <section className={`${hardware.panel} ${styles.chassis}`} aria-label={text.archive.shelf}>
      <div className={styles.head}>
        <div className="flex items-center gap-3"><Screw /><span className={hardware.label}>{text.archive.shelf}</span></div>
        <div className="flex items-center gap-3">
          <span className={styles.counter}>{String(selected + 1).padStart(2, "0")} <span>/</span> {String(projects.length).padStart(2, "0")}</span>
          <div className="flex gap-1.5">
            <HardwareButton aria-label={text.archive.previous} disabled={!canBrowse} onClick={() => step(-1)}><ChevronLeft size={17} /></HardwareButton>
            <HardwareButton aria-label={text.archive.next} disabled={!canBrowse} onClick={() => step(1)}><ChevronRight size={17} /></HardwareButton>
          </div>
          <span className="hidden sm:block"><Screw /></span>
        </div>
      </div>
      <div className={styles.bay}>
        <div ref={shelf} className={styles.viewport}>
          <motion.div
            className={styles.track}
            role="group"
            aria-label={text.archive.packages}
            onPanEnd={(event, info) => {
              if (event.pointerType !== "mouse" && Math.abs(info.offset.x) > 40 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) {
                step(info.offset.x < 0 ? 1 : -1);
              }
            }}
          >
            {projects.map((item, index) => (
              <button
                key={item.id}
                type="button"
                ref={(element) => { buttons.current[index] = element; }}
                className={styles.slot}
                data-active={index === selected}
                aria-label={item.name}
                aria-pressed={index === selected}
                tabIndex={index === selected ? 0 : -1}
                onClick={() => onSelect(item.slug)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") onSelect(item.slug);
                }}
              >
                <ProjectBox language={language} project={item} active={index === selected} eager={index === 0} />
              </button>
            ))}
          </motion.div>
        </div>
        <div className={styles.rail} aria-hidden="true" />
      </div>
      <div className={styles.readout} aria-live="polite">
        <div className={styles.selection}>
          <span className={hardware.label}><Led /> {text.archive.selected}</span>
          <h2>{project.name}</h2>
        </div>
        <dl className={styles.specs}>
          <div><dt className={hardware.label}>{text.category}</dt><dd>{projectCategories[project.category][language]}</dd></div>
          <div><dt className={hardware.label}>{text.platform}</dt><dd>{project.platforms.join(", ")}</dd></div>
        </dl>
        {url ? (
          <a className={hardware.button} href={url}>{text.openProject} <ArrowUpRight size={15} /></a>
        ) : (
          <span className={styles.unavailable}><ArrowDownRight size={15} /> {text.archive.unavailable}</span>
        )}
      </div>
    </section>
  );
}
