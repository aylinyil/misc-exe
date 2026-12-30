"use client";

import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { projects } from "@/config/projects";
import { HardwareButton, Led, Screw } from "@/components/ui/Hardware";
import hardware from "@/components/ui/Hardware.module.scss";
import { SoftwareBox } from "./SoftwareBox";
import styles from "./Archive.module.scss";

export function Archive({ selected, onSelect }: { selected: number; onSelect: (index: number) => void }) {
  const project = projects[selected];
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const shelf = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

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
  }, [selected, reduce]);

  function step(direction: number, focus = false) {
    const index = (selected + direction + projects.length) % projects.length;
    onSelect(index);
    if (focus) buttons.current[index]?.focus({ preventScroll: true });
  }

  const url = project.projectUrl ?? project.googlePlayUrl;
  return (
    <section className={`${hardware.panel} ${styles.chassis}`} aria-label="Software-Regal">
      <div className={styles.head}>
        <div className="flex items-center gap-3"><Screw /><span className={hardware.label}>Software-Regal</span></div>
        <div className="flex items-center gap-3">
          <span className={styles.counter}>{String(selected + 1).padStart(2, "0")} <span>/</span> {String(projects.length).padStart(2, "0")}</span>
          <div className="flex gap-1.5">
            <HardwareButton aria-label="Vorheriges Projekt" onClick={() => step(-1)}><ChevronLeft size={17} /></HardwareButton>
            <HardwareButton aria-label="Nächstes Projekt" onClick={() => step(1)}><ChevronRight size={17} /></HardwareButton>
          </div>
          <span className="hidden sm:block"><Screw /></span>
        </div>
      </div>
      <div className={styles.bay}>
        <div ref={shelf} className={styles.viewport}>
          <motion.div
            className={styles.track}
            role="group"
            aria-label="Softwarepackungen"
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
                onClick={() => onSelect(index)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") onSelect(index);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                  event.preventDefault();
                  step(event.key === "ArrowRight" ? 1 : -1, true);
                }}
              >
                <SoftwareBox project={item} active={index === selected} eager={index === 0} />
              </button>
            ))}
          </motion.div>
        </div>
        <div className={styles.rail} aria-hidden="true" />
      </div>
      <div className={styles.readout} aria-live="polite">
        <div className={styles.selection}>
          <span className={hardware.label}><Led /> Ausgewähltes Projekt</span>
          <h2>{project.name}</h2>
        </div>
        <dl className={styles.specs}>
          <div><dt className={hardware.label}>Kategorie</dt><dd>{project.category}</dd></div>
          <div><dt className={hardware.label}>Plattform</dt><dd>{project.platforms.join(", ")}</dd></div>
        </dl>
        {url ? (
          <a className={hardware.button} href={url}>Projekt öffnen <ArrowUpRight size={15} /></a>
        ) : (
          <span className={styles.unavailable}><ArrowDownRight size={15} /> Kein Link verfügbar</span>
        )}
      </div>
    </section>
  );
}
