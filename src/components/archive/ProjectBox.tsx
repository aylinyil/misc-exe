import Image from "next/image";
import type { CSSProperties } from "react";
import { messages } from "@/config/messages";
import { publicAsset } from "@/config/paths";
import type { Project } from "@/config/projects";
import type { Language } from "@/config/site";
import styles from "./Archive.module.scss";

export function ProjectBox({ language, project, active, eager, sizes = "235px" }: {
  language: Language;
  project: Project;
  active: boolean;
  eager: boolean;
  sizes?: string;
}) {
  const { cover, spine, back } = project.packaging;
  const text = messages[language];
  return (
    <span
      aria-hidden="true"
      className={styles.box}
      data-active={active}
      style={{ "--case-accent": project.accent } as CSSProperties}
    >
      <span className={`${styles.face} ${styles.front}`} data-glitch-cover="">
        <Image src={publicAsset(cover.src)} alt="" fill loading={eager ? "eager" : "lazy"} sizes={sizes} style={{ objectPosition: cover.position }} />
        <span className={styles.coverLabel}>
          <span>{text.projectType[project.type]} / {project.id}</span>
          <strong>{project.name}</strong>
        </span>
      </span>
      <span className={`${styles.face} ${styles.spine}`}>
        <Image src={publicAsset(spine?.src ?? cover.src)} alt="" fill sizes="45px" style={{ objectPosition: spine?.position ?? cover.position }} />
        {!spine && <span>{project.name}<small>{project.id}</small></span>}
      </span>
      <span className={`${styles.face} ${styles.back}`}>
        {back ? <Image src={publicAsset(back.src)} alt="" fill sizes={sizes} style={{ objectPosition: back.position }} /> : <span>{project.name}<br /><small>{text.archive.placeholder}</small></span>}
      </span>
      <span className={`${styles.face} ${styles.right}`} />
      <span className={`${styles.face} ${styles.top}`} />
      <span className={`${styles.face} ${styles.bottom}`} />
    </span>
  );
}
