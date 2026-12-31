"use client";

import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { messages } from "@/config/messages";
import { publicAsset } from "@/config/paths";
import type { ProjectScreenshot } from "@/config/projects";
import type { Language } from "@/config/site";
import { HardwareButton } from "@/components/ui/Hardware";
import styles from "./ProjectNotebook.module.scss";

export function ProjectScreenshots({ screenshots, language }: {
  screenshots: readonly ProjectScreenshot[];
  language: Language;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<ProjectScreenshot>();
  const { archive } = messages[language];
  const labels = archive.notebook;
  const visibleScreenshots = screenshots.slice(0, 4);
  const hasPortrait = visibleScreenshots.some(({ width, height }) => height > width);

  useLayoutEffect(() => {
    const lightbox = dialog.current;
    if (active && lightbox && !lightbox.open) lightbox.showModal();
  }, [active]);

  return (
    <>
      <div className={styles.screenshots} data-has-portrait={hasPortrait}>
        {visibleScreenshots.map((screenshot) => (
          <button
            key={screenshot.src}
            type="button"
            className={styles.screenshot}
            aria-label={labels.enlargeScreenshot + " · " + screenshot.alt[language]}
            aria-haspopup="dialog"
            onClick={() => setActive(screenshot)}
          >
            <Image
              src={publicAsset(screenshot.src)}
              alt=""
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 840px) 30vw, (max-width: 1280px) 21vw, 260px"
            />
            <span className={styles.enlarge} aria-hidden="true"><Maximize2 size={12} /></span>
            {screenshot.placeholder && <span className={styles.caption}>{archive.placeholder}</span>}
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.lightbox}
        aria-labelledby={titleId}
        onClose={() => setActive(undefined)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        {active && (
          <>
            <header className={styles.lightboxBar}>
              <h4 id={titleId}>{active.alt[language]}</h4>
              <HardwareButton aria-label={labels.closeScreenshot} onClick={() => dialog.current?.close()}>
                <X size={17} aria-hidden="true" />
              </HardwareButton>
            </header>
            <Image
              className={styles.lightboxImage}
              src={publicAsset(active.src)}
              alt={active.alt[language]}
              width={active.width}
              height={active.height}
              loading="eager"
            />
          </>
        )}
      </dialog>
    </>
  );
}
