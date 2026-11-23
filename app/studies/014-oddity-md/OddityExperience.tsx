"use client";

import {
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Credits, Wordmark } from "./NotebookText";
import { SceneToy } from "./SceneToy";
import {
  artPath,
  chapterCuts,
  closing,
  coverLines,
  experiments,
  introCuts,
  invitation,
  markdown,
  notes,
  scenes,
  studyPath,
} from "./notebook";
import styles from "./oddity.module.css";

const readerPath = `${studyPath}/read`;
const reduceMotion = "(prefers-reduced-motion: reduce)";
const sectionAttribute = "[data-oddity-scene]";
const goForward = ["ArrowDown", "PageDown", " "];
const goBack = ["ArrowUp", "PageUp"];
const coverFiles = ["cover-plate.webp", "lead-01.webp", "lead-02.webp", "lead-03.webp"] as const;
const cuts = [0, 0.36, 0.72] as const;
const noteCuts = [0, 0.55] as const;
const handleTravel = 0.02;
const introArt = Object.fromEntries(Array.from({ length: 4 }, (_, index) => [
  `--cast-0${index + 1}`,
  `url("${artPath}/intro-face-0${index + 1}.webp")`,
])) as CSSProperties;

type Wipe = { x: number; y: number; color: string; key: number };

function SceneWipe({ wipe }: { wipe: Wipe }) {
  return <div className={styles.wipe} aria-hidden="true" style={{ "--wipe-x": `${wipe.x}px`, "--wipe-y": `${wipe.y}px`, "--wipe-color": wipe.color } as CSSProperties} />;
}

function Art({ file, cover = false }: { file: string; cover?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={styles.art} src={`${artPath}/${file}`} alt="" loading={cover ? "eager" : "lazy"} fetchPriority={cover ? "high" : "auto"} decoding="async" />;
}

function Section({
  scene,
  className = "",
  children,
  cutCount,
  style,
}: {
  scene: (typeof scenes)[number];
  className?: string;
  children: ReactNode;
  cutCount?: 2 | 3;
  style?: CSSProperties;
}) {
  return (
    <section
      className={`${styles.scene} ${className}`}
      id={scene.id}
      aria-labelledby={`${scene.id}-heading`}
      data-oddity-scene=""
      data-cut-count={cutCount}
      style={{ "--scene-color": scene.color, ...style } as CSSProperties}
    >
      {children}
    </section>
  );
}

function shouldFollowLink(event: MouseEvent<HTMLAnchorElement>) {
  return event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey;
}

function sceneOffset(section: HTMLElement) {
  return section.getBoundingClientRect().top + window.scrollY;
}

function cutOffsets(section: HTMLElement) {
  return section.dataset.cutCount === "3" ? cuts : section.dataset.cutCount === "2" ? noteCuts : [0];
}

function clampProgress(value: number) {
  return Math.max(0, Math.min(1, value));
}

function storyStops(chapters: HTMLElement[], motion: boolean) {
  const viewport = window.innerHeight;
  return chapters.flatMap((chapter) => {
    const top = sceneOffset(chapter);
    const travel = chapter.offsetHeight - viewport;
    return motion && travel > 60 ? cutOffsets(chapter).map((cut) => top + travel * cut) : [top];
  });
}

function watchHold(story: HTMLElement) {
  const scene = story.querySelector<HTMLElement>(`${sectionAttribute}[data-active]`);
  const copy = scene?.querySelector<HTMLElement>(`[data-beat-copy="${scene.dataset.beat}"]`);
  const words = Number(copy?.dataset.words || 16);
  return Math.min(8200, Math.max(3400, 1100 + words * 240));
}

function WordBeat({ text, beat }: { text: string; beat: number }) {
  const words = text.split(" ");
  return (
    <p data-beat-copy={beat} data-words={words.length}>
      <span className={styles.voiceText}>{text}</span>
      <span className={styles.maskedWords} aria-hidden="true">
        {words.map((word, index) => (
          <span key={index} className={styles.wordSlot} style={{ "--word-delay": `${Math.min(390, index * 23)}ms` } as CSSProperties}>
            <span className={styles.word}>{word}</span>{" "}
          </span>
        ))}
      </span>
    </p>
  );
}

function ChapterProp({ chapter }: { chapter: number }) {
  if (chapter === 1) return <span className={styles.rollingBall} aria-hidden="true" />;
  if (chapter === 2) return <span className={styles.magnifier} aria-hidden="true"><span /></span>;
  if (chapter === 9) return <span className={styles.floatingBalloon} aria-hidden="true" />;
  return null;
}

function setReaderAddress(reading: boolean) {
  const address = new URL(window.location.href);
  if (reading) address.searchParams.set("read", "");
  else address.searchParams.delete("read");
  window.history.replaceState(window.history.state, "", address);
}

export function OddityExperience() {
  const main = useRef<HTMLElement>(null);
  const index = useRef<HTMLDialogElement>(null);
  const reader = useRef<HTMLDialogElement>(null);
  const indexClose = useRef<HTMLButtonElement>(null);
  const readerClose = useRef<HTMLButtonElement>(null);
  const readerText = useRef<HTMLPreElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const audio = useRef<AudioContext>(null);
  const [current, setCurrent] = useState(0);
  const [coverLayersReady, setCoverLayersReady] = useState(false);
  const [watching, setWatching] = useState(false);
  const [sound, setSound] = useState(false);
  const [selectedCard, setSelectedCard] = useState<string>();
  const [wipe, setWipe] = useState<Wipe>();
  const wipeCount = useRef(0);

  const showText = useCallback(() => {
    const dialog = reader.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    readerText.current?.scrollTo({ top: 0, behavior: "instant" });
    readerClose.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (window.matchMedia(reduceMotion).matches ||
        window.matchMedia("(max-width: 820px) and (orientation: portrait)").matches) return;
    let alive = true;
    const layers = coverFiles.map((file) => {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = `${artPath}/${file}`;
      return image.decode();
    });
    void Promise.all(layers).then(
      () => { if (alive) setCoverLayersReady(true); },
      () => {},
    );
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const story = main.current;
    if (!story) return;
    story.setAttribute("data-ready", "");
    const chapters = Array.from(story.querySelectorAll<HTMLElement>(sectionAttribute));
    const motion = window.matchMedia(reduceMotion);
    const parameters = new URLSearchParams(window.location.search);
    const nativeKeys = parameters.has("scroll") && !parameters.has("flick");
    let frame = 0;

    function updatePosition() {
      frame = 0;
      const viewport = window.innerHeight;
      const threshold = viewport * 0.36;
      const positions = chapters.map((chapter) => chapter.getBoundingClientRect());
      let active = 0;
      for (const [index, { height, top }] of positions.entries()) {
        const chapter = chapters[index];
        if (top <= threshold) active = index;
        if (motion.matches) {
          chapter.removeAttribute("data-beat");
          if (index === 0) chapter.style.removeProperty("--travel");
          continue;
        }
        if (top >= viewport || top <= -height) continue;
        const travel = height - viewport;
        const position = clampProgress(-top / Math.max(1, travel));
        if (index === 0) {
          chapter.style.setProperty("--travel", position.toFixed(3));
          const take = position < 0.31 ? "1" : position < 0.64 ? "2" : "3";
          if (chapter.dataset.take !== take) chapter.dataset.take = take;
        }
        if (!chapter.dataset.cutCount || travel <= 60) continue;
        const offset = cutOffsets(chapter).findLastIndex((stop) => position >= stop - handleTravel);
        const beat = String(offset + 1);
        if (chapter.dataset.beat !== beat) chapter.dataset.beat = beat;
      }
      for (const [index, chapter] of chapters.entries()) chapter.toggleAttribute("data-active", index === active);
      setCurrent(active);
      const distance = document.documentElement.scrollHeight - viewport;
      progress.current?.style.setProperty("--reading-progress", String(distance ? window.scrollY / distance : 0));
    }

    function schedulePosition() {
      if (!frame) frame = window.requestAnimationFrame(updatePosition);
    }

    function stopOnUserScroll() {
      if (!index.current?.open && !reader.current?.open) setWatching(false);
    }

    function navigateByKey(event: KeyboardEvent) {
      if (event.defaultPrevented || index.current?.open || reader.current?.open) return;
      if (event.key === "Escape") {
        setWatching(false);
        return;
      }
      if (event.metaKey || event.altKey || event.ctrlKey) return;
      const backwards = goBack.includes(event.key) || (event.key === " " && event.shiftKey);
      const forwards = goForward.includes(event.key) && !backwards;
      if (!forwards && !backwards) return;
      if (event.target instanceof HTMLElement) {
        if (event.target.closest("input, textarea, select, [contenteditable]")) return;
        if (event.key === " " && event.target.closest("button")) return;
      }
      setWatching(false);
      if (nativeKeys) return;
      event.preventDefault();
      const points = storyStops(chapters, !motion.matches);
      const position = window.scrollY;
      const destination = backwards
        ? points.findLast((point) => point < position - 16)
        : points.find((point) => point > position + 16);
      if (destination !== undefined) window.scrollTo({ top: destination, behavior: motion.matches ? "instant" : "smooth" });
    }

    function openReaderFromAddress() {
      if (new URLSearchParams(window.location.search).has("read")) showText();
    }

    if (motion.matches || parameters.has("read")) showText();
    schedulePosition();
    window.addEventListener("scroll", schedulePosition, { passive: true });
    window.addEventListener("resize", schedulePosition);
    motion.addEventListener("change", schedulePosition);
    window.addEventListener("wheel", stopOnUserScroll, { passive: true });
    window.addEventListener("touchmove", stopOnUserScroll, { passive: true });
    window.addEventListener("keydown", navigateByKey);
    window.addEventListener("popstate", openReaderFromAddress);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer.current);
      window.removeEventListener("scroll", schedulePosition);
      window.removeEventListener("resize", schedulePosition);
      motion.removeEventListener("change", schedulePosition);
      window.removeEventListener("wheel", stopOnUserScroll);
      window.removeEventListener("touchmove", stopOnUserScroll);
      window.removeEventListener("keydown", navigateByKey);
      window.removeEventListener("popstate", openReaderFromAddress);
      void audio.current?.close();
      audio.current = null;
    };
  }, [showText]);

  useEffect(() => {
    if (!watching || !main.current) return;
    const story = main.current;
    const chapters = Array.from(story.querySelectorAll<HTMLElement>(sectionAttribute));
    const motion = window.matchMedia(reduceMotion);
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let waiting = window.scrollY < 8 ? 80 : watchHold(story);
    let from = window.scrollY;
    let target: number | undefined;

    function advance(time: number) {
      if (motion.matches) {
        setWatching(false);
        return;
      }
      const delta = previous ? Math.min(time - previous, 48) : 0;
      previous = time;

      if (index.current?.open || reader.current?.open || timer.current !== undefined || document.hidden) {
        if (Math.abs(window.scrollY - from) > 14) {
          from = window.scrollY;
          target = undefined;
          elapsed = 0;
          waiting = watchHold(story);
        }
      } else {
        elapsed += delta;
        if (elapsed >= waiting && target === undefined) {
          from = window.scrollY;
          const end = document.documentElement.scrollHeight - window.innerHeight;
          target = storyStops(chapters, true).find((point) => point > from + 16) ?? end;
          target = Math.min(target, end);
          if (target <= from + 1) {
            setWatching(false);
            return;
          }
        }
        if (target !== undefined) {
          const fraction = clampProgress((elapsed - waiting) / (from < 8 ? 1050 : 610));
          const ease = fraction * fraction * (3 - 2 * fraction);
          window.scrollTo({ top: from + (target - from) * ease, behavior: "instant" });
          if (fraction === 1) {
            from = target;
            target = undefined;
            elapsed = 0;
            waiting = watchHold(story);
          }
        }
      }
      frame = window.requestAnimationFrame(advance);
    }
    frame = window.requestAnimationFrame(advance);
    return () => window.cancelAnimationFrame(frame);
  }, [watching]);

  function tick(kind: "open" | "page" | "close", enabled = sound) {
    if (!enabled || !window.AudioContext) return;
    const context = audio.current ??= new AudioContext();
    void context.resume().catch(() => {});
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    const now = context.currentTime;
    const from = kind === "close" ? 285 : 180;
    const to = kind === "page" ? 390 : kind === "open" ? 285 : 155;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + 0.14);
    volume.gain.setValueAtTime(0.001, now);
    volume.gain.exponentialRampToValueAtTime(0.055, now + 0.025);
    volume.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    oscillator.connect(volume).connect(context.destination);
    oscillator.start();
    oscillator.stop(now + 0.19);
  }

  function openIndex(event: MouseEvent<HTMLButtonElement>) {
    const dialog = index.current;
    if (!dialog || dialog.open) return;
    const button = event.currentTarget.getBoundingClientRect();
    dialog.style.setProperty("--index-x", `${button.x + button.width / 2}px`);
    dialog.style.setProperty("--index-y", `${button.y + button.height / 2}px`);
    dialog.showModal();
    const currentCard = dialog.querySelector('[aria-current="location"]');
    if (currentCard) {
      const card = currentCard.getBoundingClientRect();
      dialog.scrollTo({ top: dialog.scrollTop + card.top - (dialog.clientHeight - card.height) / 2, behavior: "instant" });
    }
    indexClose.current?.focus({ preventScroll: true });
    tick("open");
  }

  function openReader(event: MouseEvent<HTMLAnchorElement>) {
    if (shouldFollowLink(event) || !reader.current) return;
    event.preventDefault();
    setReaderAddress(true);
    showText();
    tick("open");
  }

  function closeIndex() {
    if (timer.current !== undefined) {
      window.clearTimeout(timer.current);
      timer.current = undefined;
    }
    setSelectedCard(undefined);
    setWipe(undefined);
    index.current?.close();
    tick("close");
  }

  function closeReader() {
    reader.current?.close();
    setReaderAddress(false);
    tick("close");
  }

  function jumpTo(scene: (typeof scenes)[number], event: MouseEvent<HTMLAnchorElement>, fromIndex: boolean) {
    if (shouldFollowLink(event)) return;
    const destination = document.getElementById(scene.id);
    if (!destination || timer.current !== undefined) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    if (!fromIndex) setWatching(false);
    const button = event.currentTarget.getBoundingClientRect();
    const x = button.x + button.width / 2;
    const y = button.y + button.height / 2;
    const reduced = window.matchMedia(reduceMotion).matches;

    function move(section: HTMLElement) {
      if (index.current?.open) index.current.close();
      setSelectedCard(undefined);
      if (window.location.hash !== `#${scene.id}`) window.history.pushState(window.history.state, "", `#${scene.id}`);
      window.scrollTo({ top: sceneOffset(section), behavior: "instant" });
      document.getElementById(`${scene.id}-heading`)?.focus({ preventScroll: true });
    }
    tick("page");
    if (reduced) {
      move(destination);
      return;
    }
    const reveal = () => {
      setWipe({ x, y, color: scene.color, key: ++wipeCount.current });
      timer.current = window.setTimeout(() => {
        move(destination);
        timer.current = window.setTimeout(() => {
          timer.current = undefined;
          setWipe(undefined);
        }, 230);
      }, 215);
    };
    if (fromIndex) {
      setSelectedCard(scene.id);
      timer.current = window.setTimeout(reveal, 125);
    } else {
      reveal();
    }
  }

  function toggleWatch(event: MouseEvent<HTMLButtonElement>) {
    if (window.matchMedia(reduceMotion).matches) {
      if (reader.current) {
        setReaderAddress(true);
        showText();
      }
      return;
    }
    tick(watching ? "close" : "open");
    if (!watching && current === scenes.length - 1) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    setWatching(!watching);
    event.currentTarget.focus({ preventScroll: true });
  }

  const activeScene = scenes[current];
  const currentNumber = current >= 3 && current <= 12 ? activeScene.mark.padStart(2, "0") : undefined;

  return (
    <div className={styles.experience}>
      <a className={styles.skipLink} href={readerPath} onClick={openReader}>Skip to the text</a>

      <header className={styles.hud}>
        <a href="#cover" className={styles.home} aria-label="Return to the opening" onClick={(event) => jumpTo(scenes[0], event, false)}><span className={styles.mug} aria-hidden="true" /></a>
        <span className={styles.hudName}><Wordmark /></span>
        <div className={styles.hudChapter} ref={progress} aria-live="polite">
          {currentNumber && <span>{currentNumber} · </span>}{activeScene.title}
        </div>
        <div className={styles.hudActions}>
          <button className={`${styles.hudButton} ${styles.watchButton}`} type="button" aria-label={watching ? "Stop playback and scroll manually" : "Watch the notebook"} aria-pressed={watching} onClick={toggleWatch}>
            <span className={watching ? styles.pauseIcon : styles.playIcon} aria-hidden="true" />{watching ? "scroll" : "watch"}
          </button>
          <button className={styles.hudButton} type="button" aria-haspopup="dialog" aria-controls="oddity-index" onClick={openIndex}>index<span className={styles.indexIcon} aria-hidden="true" /></button>
        </div>
      </header>

      <main ref={main} className={styles.story}>
        <Section scene={scenes[0]} className={styles.cover}>
          <div className={styles.coverStage}>
            <picture>
              <source media="(max-width: 820px) and (orientation: portrait)" srcSet={`${artPath}/hero-portrait.webp`} />
              <Art file="hero.webp" cover />
            </picture>
            {coverLayersReady && (
              <div className={styles.coverLayers} aria-hidden="true">
                <Art file={coverFiles[0]} />
                <div className={styles.coverWingLeft}><Art file={coverFiles[0]} /></div>
                <div className={styles.coverWingRight}><Art file={coverFiles[0]} /></div>
                <div className={styles.coverLead}>
                  {coverFiles.slice(1).map((file) => <Art key={file} file={file} />)}
                </div>
              </div>
            )}
            <h1 className={styles.coverTitle} id="cover-heading" tabIndex={-1}>ODDITY<span className={styles.coverDot}>.</span><em>md</em></h1>
            <div className={styles.coverCopy}>
              {coverLines.map((line) => <p key={line}><span aria-hidden="true">&gt; </span>{line}</p>)}
            </div>
            <div className={styles.coverFoot}>
              <Credits />
              <time dateTime="2026-11-19">19 Nov 2026</time>
              <a className={styles.scrollCue} href="#the-notebook" onClick={(event) => jumpTo(scenes[1], event, false)}><span aria-hidden="true">↓</span> scroll</a>
            </div>
            <span className={styles.coverDirector} aria-hidden="true" />
          </div>
        </Section>

        <Section scene={scenes[1]} className={styles.intro} cutCount={3} style={introArt}>
          <div className={styles.introStage}>
            <h2 className={styles.introWords} id="the-notebook-heading" tabIndex={-1}>
              <span className={styles.voiceText}>Odd things</span>
              <span className={styles.oddGlyph} aria-hidden="true">odd</span>
              <span className={styles.thingsGlyph} aria-hidden="true">things</span>
            </h2>
            <div className={styles.tableau} aria-hidden="true">
              <span className={styles.questionsGlyph}>questions</span>
              <div className={styles.tableCast}>
                {[1, 2, 3, 4].map((person) => <div key={person} style={{ "--person": person } as CSSProperties}><Art file={`intro-face-0${person}.webp`} /></div>)}
              </div>
              <div className={styles.tableEdge} />
            </div>
            <div className={styles.introCopy}>
              <span className={styles.directorDot} aria-hidden="true" />
              {introCuts.map((text, index) => <WordBeat text={text} beat={index + 1} key={text} />)}
            </div>
          </div>
        </Section>

        <Section scene={scenes[2]} className={styles.act}>
          <Art file="interstitial.webp" />
          <div className={styles.actTypo}>
            <h2 id="small-experiments-heading" tabIndex={-1}><span aria-hidden="true">##</span> small<br />experiments</h2>
            <p>{invitation}</p>
          </div>
        </Section>

        {experiments.map(({ title, body }, index) => {
          const chapter = index + 1;
          const sceneIndex = index + 3;
          const scene = scenes[sceneIndex];
          const direction = chapterCuts[index];
          const cut = body[0].indexOf(direction.insert);
          const lines = [body[0].slice(0, cut).trimEnd(), body[0].slice(cut), body[1]];

          return (
            <Section key={scene.id} scene={scene} className={styles.chapter} cutCount={3} style={{
              "--camera-origin": direction.origin,
              "--camera-scale": direction.scale,
              "--camera-x": direction.x,
              "--camera-y": direction.y,
              "--camera-time": direction.time,
              "--camera-turn": direction.turn,
              "--camera-saturation": direction.saturation,
              "--scene-accent": direction.accent,
            } as CSSProperties}>
              <div className={styles.stage}>
                <div className={styles.framing}>
                  <Art file={scene.art} />
                  <ChapterProp chapter={chapter} />
                </div>
                <div className={styles.stageVeil} />
                <h2 id={`${scene.id}-heading`} tabIndex={-1}><span aria-hidden="true">###</span> {chapter}. {title}</h2>
                <div className={styles.stageCopy}>
                  {lines.map((text, beat) => <WordBeat text={text} beat={beat + 1} key={text} />)}
                </div>
                {(chapter === 5 || chapter === 9 || chapter === 10) && <SceneToy chapter={chapter} active={current === sceneIndex} />}
              </div>
            </Section>
          );
        })}

        <Section scene={scenes[13]} className={styles.notes} cutCount={2}>
          <div className={styles.stage}>
            <Art file="scene-11.webp" />
            <div className={styles.stageVeil} />
            <h2 id="worktable-notes-heading" tabIndex={-1}><span aria-hidden="true">##</span> Worktable notes</h2>
            <div className={styles.stageCopy}>
              {notes.map(({ title, items }, beat) => (
                <div data-beat-copy={beat + 1} className={styles.noteList} key={title}>
                  <h3>{title}</h3>
                  <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section scene={scenes[14]} className={styles.outro}>
          <Art file="scene-12.webp" />
          <div className={styles.outroContent}>
            <h2 id="close-the-notebook-heading" tabIndex={-1}>Lights out<em>.</em></h2>
            <p>{closing}</p>
            <div className={styles.outroLinks}>
              <a href={readerPath} onClick={openReader}>Read the .md ↗</a>
              <a href="#cover" onClick={(event) => jumpTo(scenes[0], event, false)}>Start over ↑</a>
            </div>
            <Credits />
          </div>
        </Section>
      </main>

      <dialog
        id="oddity-index"
        className={styles.indexDialog}
        aria-label="Chapter index"
        ref={index}
        onCancel={(event) => { event.preventDefault(); closeIndex(); }}
      >
        <div className={styles.hud}>
          <a href="#cover" className={styles.home} aria-label="Return to the opening" onClick={(event) => jumpTo(scenes[0], event, false)}><span className={styles.mug} aria-hidden="true" /></a>
          <span className={styles.hudName}><Wordmark /></span>
          <span className={styles.hudChapter}>{currentNumber && <span>{currentNumber} · </span>}{activeScene.title}</span>
          <div className={styles.hudActions}>
            <button className={`${styles.hudButton} ${styles.indexClose}`} type="button" aria-label="Close the index" ref={indexClose} onClick={closeIndex}>index <span aria-hidden="true">×</span></button>
          </div>
        </div>
        <nav className={styles.indexGrid} aria-label="Notebook scenes">
          {scenes.map((scene) => (
            <a
              key={scene.id}
              href={`#${scene.id}`}
              className={styles.card}
              aria-current={activeScene.id === scene.id ? "location" : undefined}
              data-picked={selectedCard === scene.id || undefined}
              onClick={(event) => jumpTo(scene, event, true)}
              style={{ "--card-color": scene.color } as CSSProperties}
            >
              <div className={styles.cardImage}>
                {scene.art === "intro" ? <span className={styles.introThumbnail} aria-hidden="true">odd things.</span>
                  : scene.art === "act" ? <><Art file="interstitial.webp" /><span className={styles.actThumbnail} aria-hidden="true">small<br />experiments</span></>
                    : <Art file={scene.art} />}
              </div>
              <div className={styles.cardLabel}><em aria-hidden="true">{scene.mark}</em><span>{scene.title}</span></div>
            </a>
          ))}
          <a href={readerPath} className={styles.card} onClick={openReader}>
            <div className={`${styles.cardImage} ${styles.readerThumbnail}`} aria-hidden="true"><span># ODDITY.md</span><span>## small experiments</span><span>&gt; …</span></div>
            <div className={styles.cardLabel}><em aria-hidden="true">#</em><span>Read the .md</span></div>
          </a>
        </nav>
        <div className={styles.indexFoot}>
          <button type="button" aria-pressed={sound} onClick={() => { if (!sound) tick("open", true); setSound(!sound); }}>Sound {sound ? "on" : "off"}</button>
        </div>
        {wipe && <SceneWipe key={wipe.key} wipe={wipe} />}
      </dialog>

      <dialog
        className={styles.readerDialog}
        aria-labelledby="oddity-reader-heading"
        ref={reader}
        onCancel={(event) => { event.preventDefault(); closeReader(); }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const panel = event.currentTarget.getBoundingClientRect();
          if (event.clientX < panel.left || event.clientX > panel.right || event.clientY < panel.top || event.clientY > panel.bottom) closeReader();
        }}
      >
        <div className={styles.readerBar}>
          <span id="oddity-reader-heading">ODDITY.md</span>
          <a href={`${studyPath}/download`} download="ODDITY.md">download ↓</a>
          <button aria-label="Close the text and return to the illustrations" ref={readerClose} type="button" onClick={closeReader}>close ×</button>
        </div>
        <pre className={styles.rawNotebook} ref={readerText} tabIndex={0} aria-label="Markdown contents">{markdown}</pre>
      </dialog>

      {wipe && <SceneWipe key={wipe.key} wipe={wipe} />}
    </div>
  );
}
