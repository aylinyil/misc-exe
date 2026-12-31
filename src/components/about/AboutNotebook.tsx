"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionStyle, type MotionValue } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import type { AboutNotebookConfig, AboutNotebookIllustration } from "@/config/about";
import { sentinelSecurityUrl, type AboutJournalPage } from "@/config/aboutJournal";
import { messages } from "@/config/messages";
import { publicAsset } from "@/config/paths";
import type { Language } from "@/config/site";
import { HardwareButton } from "../ui/Hardware";
import { SoundSwitch } from "../ui/SoundSwitch";
import styles from "./AboutNotebook.module.scss";

const foldEase = [.42, .04, .26, 1] as const;

function Illustration({ asset, className }: { asset: AboutNotebookIllustration; className: string }) {
  return (
    <Image
      {...asset}
      src={publicAsset(asset.src)}
      className={`${styles.illustration} ${className}`}
      alt=""
      loading="eager"
      draggable={false}
    />
  );
}

function Page({ page, side, language, illustrations, leafRef }: {
  page: AboutJournalPage;
  side: "left" | "right";
  language: Language;
  illustrations: AboutNotebookConfig["illustrations"];
  leafRef: Ref<HTMLDivElement>;
}) {
  const headingId = useId();
  const isLeft = side === "left";
  return (
    <article
      lang={language}
      className={`${styles.paper} ${isLeft ? styles.leftPage : styles.rightPage}`}
      aria-labelledby={headingId}
      tabIndex={0}
    >
      <div className={styles.leaf} ref={leafRef}>
        <div>
          <header className={styles.pageHeading}>
            <h2 id={headingId}>{page.heading}</h2>
            {!isLeft && <Illustration className={styles.sigil} asset={illustrations.sigil} />}
          </header>
          <div className={styles.prose}>
            {page.paragraphs.map((paragraph, index) => (
              <p key={index}>
                {typeof paragraph === "string" ? paragraph : (
                  <>{paragraph.before}<a href={sentinelSecurityUrl}>{paragraph.link}</a>{paragraph.after}</>
                )}
              </p>
            ))}
          </div>
          {!isLeft && <Illustration className={styles.signature} asset={illustrations.signature} />}
        </div>
        <footer className={styles.pageFooter}>
          {isLeft && (
            <div className={styles.decorationRow}>
              <Illustration className={styles.guitar} asset={illustrations.guitar} />
              <Illustration className={styles.ticket} asset={illustrations.ticket} />
              <Illustration className={styles.paw} asset={illustrations.paw} />
            </div>
          )}
          <span className={styles.folio} aria-hidden="true">{isLeft ? "01" : "02"}</span>
        </footer>
      </div>
    </article>
  );
}

export function AboutNotebook({ content, language, onDismiss }: {
  content: AboutNotebookConfig;
  language: Language;
  onDismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const leftLeaf = useRef<HTMLDivElement>(null);
  const rightLeaf = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [closing, setClosing] = useState(false);
  const [readable, setReadable] = useState(Boolean(reduce));
  const [arrived, setArrived] = useState(false);
  const [coverReady, setCoverReady] = useState(false);
  const presence = useMotionValue(reduce ? 1 : 0);
  const fold = useMotionValue(reduce ? 1 : 0);
  const coverAngle = useTransform(fold, [0, 1], ["0deg", "-180deg"]);
  // WebKit can paint the mirrored side through a nested 3D transform.
  const coverVisibility = useTransform(fold, (value) => value < .5 ? "visible" : "hidden");
  const insideVisibility = useTransform(fold, (value) => value < .5 ? "hidden" : "visible");
  const bookOffset = useTransform(fold, [0, 1], ["-25%", "0%"]);
  const bookTilt = useTransform(fold, [0, 1], ["10deg", "0deg"]);
  const bookRoll = useTransform(fold, [0, 1], ["-3deg", "0deg"]);
  const foldScale = useTransform(fold, [0, .45, 1], [1, .9, 1]);
  const arrivalScale = useTransform(presence, [0, 1], [.94, 1]);
  const arrivalY = useTransform(presence, [0, 1], [14, 0]);
  const bookStyle: MotionStyle & Record<`--${string}`, MotionValue<number> | MotionValue<string>> = {
    "--cover-angle": coverAngle,
    "--book-offset": bookOffset,
    "--book-tilt": bookTilt,
    "--book-roll": bookRoll,
    "--fold-progress": fold,
    "--fold-scale": foldScale,
  };
  const text = messages[language];
  const { cover, illustrations } = content;
  const { left, right } = text.aboutJournal;
  const hasArtwork = cover.aspectRatio !== undefined;
  const assemblyStyle: CSSProperties & { "--cover-ratio"?: number } = { "--cover-ratio": cover.aspectRatio };

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;

    element.showModal();
    closeButton.current?.focus({ preventScroll: true });
    return () => { element.close(); };
  }, []);

  useLayoutEffect(() => {
    const spread = book.current;
    const leftPage = leftLeaf.current;
    const rightPage = rightLeaf.current;
    if (!spread || !leftPage || !rightPage) return;

    // Measure the copy and footer separately so spare space above the footer does
    // not become part of the reading height when the book is resized.
    const leaves = [[leftPage, "--left-reading-height"], [rightPage, "--right-reading-height"]] as const;
    const measure = () => {
      for (const [leaf, property] of leaves) {
        const { paddingTop, paddingBottom } = getComputedStyle(leaf);
        const contentHeight = Array.from(leaf.children).reduce((height, child) => height + (child as HTMLElement).offsetHeight, 0);
        spread.style.setProperty(property, `${Math.ceil(contentHeight + parseFloat(paddingTop) + parseFloat(paddingBottom))}px`);
      }
    };
    const observer = new ResizeObserver(measure);
    for (const [leaf] of leaves) {
      for (const section of leaf.children) observer.observe(section);
    }
    measure();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduce) {
      if (closing) {
        dialog.current?.close();
        onDismiss();
      } else {
        presence.set(1);
        fold.set(1);
      }
      return;
    }

    let next: ReturnType<typeof animate> | undefined;
    const first = closing
      ? animate(fold, 0, {
        duration: .8 * fold.get(),
        ease: foldEase,
        onComplete: () => {
          next = animate(presence, 0, {
            delay: .17,
            duration: .26,
            ease: "easeIn",
            onComplete: () => {
              dialog.current?.close();
              onDismiss();
            },
          });
        },
      })
      : animate(presence, 1, {
        duration: .27,
        ease: "easeOut",
        onComplete: () => setArrived(true),
      });

    return () => {
      first.stop();
      next?.stop();
    };
  }, [closing, fold, onDismiss, presence, reduce]);

  useEffect(() => {
    if (reduce || closing || !arrived || !coverReady) return;

    const opening = animate(fold, 1, {
      delay: .2,
      duration: .86,
      ease: foldEase,
      onComplete: () => setReadable(true),
    });
    return () => { opening.stop(); };
  }, [arrived, closing, coverReady, fold, reduce]);

  function close() {
    if (closing) return;
    viewport.current?.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
    setClosing(true);
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label={text.about}
      data-about-state={closing ? "closing" : readable || reduce ? "open" : "opening"}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <motion.div className={styles.shade} style={{ opacity: presence }} aria-hidden="true" />
      <div ref={viewport} className={styles.viewport}>
        <div className={styles.stage}>
          <div className={hasArtwork ? `${styles.assembly} ${styles.artwork}` : styles.assembly} style={assemblyStyle}>
            <motion.div
              className={styles.controls}
              style={{ opacity: presence }}
            >
              <SoundSwitch language={language} />
              <HardwareButton ref={closeButton} aria-label={text.closeAbout} aria-disabled={closing || undefined} onClick={close}>
                <X size={16} aria-hidden="true" />
              </HardwareButton>
            </motion.div>
            <motion.div className={styles.scene} style={{ opacity: presence, scale: arrivalScale, y: arrivalY }}>
              <motion.div ref={book} className={styles.book} style={bookStyle}>
                <div className={styles.lid}>
                  <motion.div className={styles.cover} style={{ visibility: coverVisibility }} aria-hidden="true">
                    <Image
                      src={publicAsset(cover.src)}
                      alt=""
                      fill
                      sizes="(max-width: 575px) 95vw, (max-width: 800px) and (orientation: portrait) 544px, 530px"
                      loading="eager"
                      onLoad={() => setCoverReady(true)}
                      onError={() => setCoverReady(true)}
                    />
                    {(cover.title || cover.subtitle) && (
                      <div className={styles.imprint}>
                        {cover.subtitle && <span>{cover.subtitle}</span>}
                        {cover.title && <strong>{cover.title}</strong>}
                      </div>
                    )}
                  </motion.div>
                  <motion.div className={styles.inside} style={{ visibility: insideVisibility }} inert={closing || !(readable || reduce)}>
                    <Page page={left} side="left" language={language} illustrations={illustrations} leafRef={leftLeaf} />
                  </motion.div>
                </div>
                <div className={styles.base} inert={closing || !(readable || reduce)}>
                  <Page page={right} side="right" language={language} illustrations={illustrations} leafRef={rightLeaf} />
                </div>
                <div className={styles.spine} aria-hidden="true" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
