"use client";

import { Archive as ArchiveIcon, ArrowLeftRight, CircleHelp, Monitor, Tv, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/config/site";
import { messages, pageTitle } from "@/config/messages";
import { projectCategories, projects } from "@/config/projects";
import { Archive } from "./archive/Archive";
import { Channels } from "./channels/Channels";
import { HardwareButton, Led } from "./ui/Hardware";
import { useLanguage } from "./useLanguage";
import hardware from "./ui/Hardware.module.scss";
import styles from "./Portfolio.module.scss";

function subscribeToView(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getView(): "archive" | "channels" {
  return window.location.hash === "#channels" ? "channels" : "archive";
}

const platforms = [...new Set(projects.flatMap((project) => project.platforms))];
const categories = [...new Set(projects.map((project) => project.category))];

export function Portfolio() {
  const view = useSyncExternalStore<ReturnType<typeof getView>>(subscribeToView, getView, () => "archive");
  const [language, setLanguage] = useLanguage();
  const languageCode = language.toUpperCase();
  const nextLanguage = language === "de" ? "en" : "de";
  const text = messages[language];
  const viewText = text[view];
  const [selectedSlug, setSelectedSlug] = useState(projects[0].slug);
  const [platform, setPlatform] = useState("");
  const [category, setCategory] = useState("");
  const platformFilter = useRef<HTMLSelectElement>(null);
  const about = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const isArchive = view === "archive";
  const platformOptions = [...platforms].sort((a, b) => a.localeCompare(b, language));
  const categoryOptions = categories.map((id) => ({ id, label: projectCategories[id][language] }))
    .sort((a, b) => a.label.localeCompare(b.label, language));
  const filteredProjects = projects.filter((project) =>
    (!platform || project.platforms.includes(platform)) && (!category || project.category === category),
  );
  const selected = Math.max(0, filteredProjects.findIndex((project) => project.slug === selectedSlug));

  return (
    <MotionConfig reducedMotion="user">
      <title>{pageTitle(language)}</title>
      <meta name="description" content={text.description} />
      <meta property="og:description" content={text.description} />
      <meta property="og:locale" content={text.ogLocale} />
      <div className={styles.environment} data-view={view}>
        <a
          className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:p-3 focus:bg-black"
          href="#portfolio-view"
          onClick={(event) => { event.preventDefault(); main.current?.focus(); }}
        >
          {text.skip}
        </a>
        <header className={styles.masthead}>
          <div className={`${styles.shell} ${styles.headerInner}`}>
            <a className={styles.brand} href="#archive" aria-label={site.name + " – " + text.archive.nav}>
              <span className={styles.brandIcon}><Monitor size={19} aria-hidden="true" /></span>
              <span>{site.name}</span>
            </a>
            <nav className={styles.nav} aria-label={text.navigation}>
              <a className={`${hardware.button} ${isArchive ? hardware.active : ""}`} href="#archive" aria-current={isArchive ? "page" : undefined}>
                <ArchiveIcon size={15} aria-hidden="true" /> {text.archive.nav}
              </a>
              <a className={`${hardware.button} ${!isArchive ? hardware.active : ""}`} href="#channels" aria-current={!isArchive ? "page" : undefined}>
                <Tv size={15} aria-hidden="true" /> {text.channels.nav}
              </a>
            </nav>
            <div className={styles.headerActions}>
              <HardwareButton
                className={styles.languageSwitch}
                aria-label={`${languageCode} · ${text.switchLanguage}`}
                title={text.switchLanguage}
                onClick={() => setLanguage(nextLanguage)}
              >
                <span>{languageCode}</span>
                <ArrowLeftRight className={styles.switchIcon} aria-hidden="true" size={14} />
              </HardwareButton>
              <HardwareButton className={styles.about} aria-haspopup="dialog" onClick={() => about.current?.showModal()}>
                <CircleHelp size={15} aria-hidden="true" /> {text.about}
              </HardwareButton>
            </div>
          </div>
        </header>

        <main ref={main} className={`${styles.shell} ${styles.main}`} id="portfolio-view" tabIndex={-1}>
          <div className={styles.intro}>
            <div>
              <h1>{viewText.title}</h1>
              <p>{viewText.intro}</p>
            </div>
            {isArchive ? (
              <div className={styles.filters} role="group" aria-label={text.archive.filters}>
                <label>
                  <span className={hardware.label}>{text.platform}</span>
                  <select ref={platformFilter} value={platform} onChange={(event) => setPlatform(event.target.value)}>
                    <option value="">{text.archive.allPlatforms}</option>
                    {platformOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label>
                  <span className={hardware.label}>{text.category}</span>
                  <select value={category} onChange={(event) => setCategory(event.target.value)}>
                    <option value="">{text.archive.allCategories}</option>
                    {categoryOptions.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                  </select>
                </label>
                {(platform || category) && (
                  <HardwareButton onClick={() => {
                    platformFilter.current?.focus();
                    setPlatform("");
                    setCategory("");
                  }}>
                    {text.archive.reset}
                  </HardwareButton>
                )}
                <span className="sr-only" role="status">{text.archive.results(filteredProjects.length, projects.length)}</span>
              </div>
            ) : (
              <span className={styles.collection}><Led /> {text.projectCount(projects.length)}</span>
            )}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              initial={{ opacity: 0, y: reduce ? 0 : 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -5 }}
              transition={{ duration: reduce ? 0 : .16 }}
            >
              {isArchive && filteredProjects.length > 0 && (
                <Archive language={language} projects={filteredProjects} selected={selected} onSelect={setSelectedSlug} />
              )}
              {isArchive && filteredProjects.length === 0 && (
                <div className={`${hardware.panel} ${styles.emptyArchive}`}>
                  <h2>{text.archive.empty}</h2>
                  <p>{text.archive.emptyHint}</p>
                </div>
              )}
              {!isArchive && <Channels language={language} />}
            </motion.div>
          </AnimatePresence>
          {(!isArchive || filteredProjects.length > 1) && <p className={styles.hint}>{viewText.hint}</p>}
        </main>

        <footer className={`${styles.shell} ${styles.footer}`}>
          <span>{site.name}</span>
          <span>{text.footer}</span>
        </footer>
      </div>

      <dialog ref={about} className={hardware.dialog} aria-labelledby="about-title">
        <div className={styles.aboutContent}>
          <div className="flex items-center justify-between gap-4">
            <h2 id="about-title">{site.name}</h2>
            <HardwareButton aria-label={text.closeAbout} onClick={() => about.current?.close()}><X size={16} /></HardwareButton>
          </div>
          <p>{text.description}</p>
          <p>{text.aboutBody}</p>
        </div>
      </dialog>
    </MotionConfig>
  );
}
