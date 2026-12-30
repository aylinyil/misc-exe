import Image from "next/image";
import type { CSSProperties } from "react";
import type { Project } from "@/config/projects";
import styles from "./Archive.module.scss";

export function SoftwareBox({ project, active, eager }: { project: Project; active: boolean; eager: boolean }) {
  const { cover, spine, back } = project.packaging;
  return (
    <span
      aria-hidden="true"
      className={styles.box}
      data-active={active}
      style={{ "--case-accent": project.accent } as CSSProperties}
    >
      <span className={`${styles.face} ${styles.front}`}>
        <Image src={cover.src} alt="" fill loading={eager ? "eager" : "lazy"} sizes="235px" style={{ objectPosition: cover.position }} />
        <span className={styles.coverLabel}>
          <span>{project.type === "game" ? "SPIEL" : "APP"} / {project.id}</span>
          <strong>{project.name}</strong>
        </span>
      </span>
      <span className={`${styles.face} ${styles.spine}`}>
        <Image src={spine?.src ?? cover.src} alt="" fill sizes="45px" style={{ objectPosition: spine?.position ?? cover.position }} />
        {!spine && <span>{project.name}<small>{project.id}</small></span>}
      </span>
      <span className={`${styles.face} ${styles.back}`}>
        {back ? <Image src={back.src} alt="" fill sizes="235px" style={{ objectPosition: back.position }} /> : <span>{project.name}<br /><small>Platzhalter</small></span>}
      </span>
      <span className={`${styles.face} ${styles.right}`} />
      <span className={`${styles.face} ${styles.top}`} />
      <span className={`${styles.face} ${styles.bottom}`} />
    </span>
  );
}
