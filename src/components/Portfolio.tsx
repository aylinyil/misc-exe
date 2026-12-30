"use client";

import { Archive as ArchiveIcon, CircleHelp, Monitor, Tv, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/config/site";
import { projects } from "@/config/projects";
import { Archive } from "./archive/Archive";
import { Channels } from "./channels/Channels";
import { HardwareButton, Led } from "./ui/Hardware";
import hardware from "./ui/Hardware.module.scss";
import styles from "./Portfolio.module.scss";

function subscribeToView(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getView() {
  return window.location.hash === "#channels" ? "channels" : "archive";
}

export function Portfolio() {
  const view = useSyncExternalStore(subscribeToView, getView, () => "archive");
  const [selected, setSelected] = useState(0);
  const about = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const isArchive = view === "archive";

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.environment}>
        <a
          className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:p-3 focus:bg-black"
          href="#portfolio-view"
          onClick={(event) => { event.preventDefault(); main.current?.focus(); }}
        >
          Zum Inhalt
        </a>
        <header className={styles.masthead}>
          <div className={`${styles.shell} ${styles.headerInner}`}>
            <a className={styles.brand} href="#archive" aria-label={site.name + " – Archiv"}>
              <span className={styles.brandIcon}><Monitor size={19} aria-hidden="true" /></span>
              <span>{site.name}</span>
            </a>
            <nav className={styles.nav} aria-label="Hauptnavigation">
              <a className={`${hardware.button} ${isArchive ? hardware.active : ""}`} href="#archive" aria-current={isArchive ? "page" : undefined}>
                <ArchiveIcon size={15} aria-hidden="true" /> Archive
              </a>
              <a className={`${hardware.button} ${!isArchive ? hardware.active : ""}`} href="#channels" aria-current={!isArchive ? "page" : undefined}>
                <Tv size={15} aria-hidden="true" /> Channels
              </a>
            </nav>
            <HardwareButton className={styles.about} aria-haspopup="dialog" onClick={() => about.current?.showModal()}>
              <CircleHelp size={15} aria-hidden="true" /> About
            </HardwareButton>
          </div>
        </header>

        <main ref={main} className={`${styles.shell} ${styles.main}`} id="portfolio-view" tabIndex={-1}>
          <div className={styles.intro}>
            <div>
              <h1>{isArchive ? "Software-Archiv" : "TV-Kanäle"}</h1>
              <p>{isArchive ? "Apps und Spiele zum Durchstöbern." : "Vorschauen und Details zu den Projekten."}</p>
            </div>
            <span className={styles.collection}><Led /> {projects.length} Projekte</span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              initial={{ opacity: 0, y: reduce ? 0 : 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -5 }}
              transition={{ duration: reduce ? 0 : .16 }}
            >
              {isArchive ? <Archive selected={selected} onSelect={setSelected} /> : <Channels />}
            </motion.div>
          </AnimatePresence>
          <p className={styles.hint}>{isArchive ? "Packung auswählen · mit ← → oder per Wischgeste blättern" : "Vorschau am Bildschirm oder per Play-Taste starten"}</p>
        </main>

        <footer className={`${styles.shell} ${styles.footer}`}>
          <span>{site.name}</span>
          <span>Beispielprojekte · Demo-Medien</span>
        </footer>
      </div>

      <dialog ref={about} className={hardware.dialog} aria-labelledby="about-title">
        <div className={styles.aboutContent}>
          <div className="flex items-center justify-between gap-4">
            <h2 id="about-title">{site.name}</h2>
            <HardwareButton aria-label="About schließen" onClick={() => about.current?.close()}><X size={16} /></HardwareButton>
          </div>
          <p>{site.description}</p>
          <p>Im Archiv stehen die Softwarepackungen. Unter Channels findest du die Vorschauen auf den jeweiligen CRT-Fernsehern.</p>
        </div>
      </dialog>
    </MotionConfig>
  );
}
