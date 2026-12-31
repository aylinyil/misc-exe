"use client";

import { Archive as ArchiveIcon, ArrowLeftRight, CircleHelp, Monitor, Tv } from "lucide-react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import type { AboutNotebookConfig } from "@/config/about";
import { site } from "@/config/site";
import { messages, pageTitle } from "@/config/messages";
import { publicAsset } from "@/config/paths";
import { projectCategories, projects } from "@/config/projects";
import { AboutNotebook } from "./about/AboutNotebook";
import { Archive } from "./archive/Archive";
import { Channels } from "./channels/Channels";
import { GlitchMascot } from "./mascot/GlitchMascot";
import { HardwareButton, Led } from "./ui/Hardware";
import { HardwareSelect } from "./ui/HardwareSelect";
import { SoundSwitch } from "./ui/SoundSwitch";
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

export function Portfolio({ aboutNotebook }: { aboutNotebook: AboutNotebookConfig }) {
  preload(publicAsset(aboutNotebook.cover.src), { as: "image" });
  const view = useSyncExternalStore<ReturnType<typeof getView>>(subscribeToView, getView, () => "archive");
  const [language, setLanguage] = useLanguage();
  const languageCode = language.toUpperCase();
  const nextLanguage = language === "de" ? "en" : "de";
  const text = messages[language];
  const viewText = text[view];
  const [selectedSlug, setSelectedSlug] = useState(projects[0].slug);
  const [platform, setPlatform] = useState("");
  const [category, setCategory] = useState("");
  const platformFilter = useRef<HTMLButtonElement>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutTrigger = useRef<HTMLButtonElement>(null);
  const dismissAbout = useCallback(() => {
    setAboutOpen(false);
    aboutTrigger.current?.focus({ preventScroll: true });
  }, []);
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
        <header className={styles.masthead} data-glitch="header">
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
              <SoundSwitch language={language} />
              <HardwareButton ref={aboutTrigger} className={styles.about} aria-label={text.about}
                aria-haspopup="dialog" aria-expanded={aboutOpen} onClick={() => setAboutOpen(true)}>
                <CircleHelp size={15} aria-hidden="true" /> <span>{text.about}</span>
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
                <HardwareSelect label={text.platform} value={platform} onChange={setPlatform} buttonRef={platformFilter}
                  options={[{ value: "", label: text.archive.allPlatforms }, ...platformOptions.map(item => ({ value: item, label: item }))]} />
                <HardwareSelect label={text.category} value={category} onChange={setCategory}
                  options={[{ value: "", label: text.archive.allCategories }, ...categoryOptions.map(({ id, label }) => ({ value: id, label }))]} />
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
              className="relative"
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
              <GlitchMascot language={language} />
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className={`${styles.shell} ${styles.footer}`}>
          <span>{site.name}</span>
        </footer>
      </div>

      {aboutOpen && <AboutNotebook content={aboutNotebook} language={language} onDismiss={dismissAbout} />}
    </MotionConfig>
  );
}
