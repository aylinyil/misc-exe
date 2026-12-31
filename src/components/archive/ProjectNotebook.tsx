"use client";

import Image from "next/image";
import { ArrowUpRight, Images, NotebookTabs, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { messages } from "@/config/messages";
import { publicAsset } from "@/config/paths";
import { projectCategories, type Project } from "@/config/projects";
import type { Language } from "@/config/site";
import { HardwareButton, Led } from "@/components/ui/Hardware";
import hardware from "@/components/ui/Hardware.module.scss";
import { ProjectBox } from "./ProjectBox";
import { ProjectScreenshots } from "./ProjectScreenshots";
import archive from "./Archive.module.scss";
import styles from "./ProjectNotebook.module.scss";

export function ProjectNotebook({ language, project, onClose }: {
  language: Language;
  project: Project;
  onClose: () => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const text = messages[language];
  const labels = text.archive.notebook;
  const { releaseDate, googlePlayUrl, screenshots } = project;

  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);

  const date = releaseDate ? new Date(releaseDate + "T00:00:00Z") : undefined;
  const formattedDate = date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(date)
    : undefined;

  return (
    <div className={styles.detailStage}>
      <motion.div
        className={styles.coverStage}
        initial={{ x: reduce ? 0 : 26, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: reduce ? 0 : .28 }}
      >
        <div className={archive.focusedBox}>
          <ProjectBox language={language} project={project} active eager sizes="(max-width: 760px) 174px, 221px" />
        </div>
      </motion.div>
      <motion.section
        className={styles.notebook}
        data-glitch="notebook"
        aria-labelledby="archive-project-title"
        initial={{ opacity: 0, rotateY: reduce ? 0 : -9 }}
        animate={{ opacity: 1, rotateY: 0 }}
        transition={{ duration: reduce ? 0 : .32, ease: "easeOut" }}
      >
        <header className={styles.notebookBar}>
          <span><NotebookTabs size={17} aria-hidden="true" /> {labels.title}</span>
          <HardwareButton className={styles.close} aria-label={labels.close} title={labels.close} onClick={onClose}>
            <X size={17} aria-hidden="true" />
          </HardwareButton>
        </header>
        <div className={styles.spread}>
          <div className={`${styles.page} ${styles.record}`}>
            <div className={styles.projectStatus}><Led /> {text.channels.statusLabel[project.status]}</div>
            <h2 id="archive-project-title" ref={title} tabIndex={-1}>{project.name}</h2>
            <p className={styles.description}>{project.description[language]}</p>
            <dl className={styles.facts}>
              <div><dt>{labels.author}</dt><dd>{project.author ?? labels.missing}</dd></div>
              <div>
                <dt>{labels.releaseDate}</dt>
                <dd>{formattedDate ? <time dateTime={releaseDate}>{formattedDate}</time> : labels.missing}</dd>
              </div>
              <div><dt>{text.category}</dt><dd>{projectCategories[project.category][language]}</dd></div>
              <div><dt>{text.platform}</dt><dd>{project.platforms.join(", ")}</dd></div>
            </dl>
            {googlePlayUrl ? (
              <a className={`${hardware.button} ${styles.store}`} href={googlePlayUrl}>
                {labels.store} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ) : (
              <HardwareButton className={styles.store} disabled>
                {labels.missingStore} <ArrowUpRight size={15} aria-hidden="true" />
              </HardwareButton>
            )}
          </div>
          <div className={`${styles.page} ${styles.media}`}>
            <h3 className={styles.mediaHeading}><Images size={15} aria-hidden="true" /> {labels.screenshots}</h3>
            {screenshots?.length ? (
              <ProjectScreenshots key={project.id} language={language} screenshots={screenshots} />
            ) : (
              <>
                <figure className={styles.artwork}>
                  <Image src={publicAsset(project.preview.src)} alt="" fill sizes="(max-width: 600px) 88vw, 420px" style={{ objectPosition: project.preview.position }} />
                  <figcaption>{project.preview.placeholder ? labels.previewArt : labels.previewImage}</figcaption>
                </figure>
                <p className={styles.missingScreens}>{labels.screenshotPlaceholder}</p>
              </>
            )}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
