"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { projects, type Project } from "@/data/projects";
import { ProjectPreview, ProjectShareCover } from "@/components/ProjectPreview";
import { motionIsStill, onMotionPauseChange } from "@/components/motion";

const pad = (value: number) => String(value).padStart(2, "0");
const announce = (index: number) =>
  `${index + 1} of ${projects.length}: ${projects[index].name}`;

// Plex Toolkit has no website, so it shows an illustrative run with sample
// data. It plays once when first seen, and can be run again.
function TerminalPreview({
  active,
  tabIndex,
}: {
  active: boolean;
  tabIndex?: number;
}) {
  const element = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const running = run > 0 && step < 4;

  useEffect(() => {
    const target = element.current;
    if (!target || !active || seen.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.5) return;
        seen.current = true;
        observer.disconnect();
        setRun((count) => count + 1);
      },
      { threshold: 0.5 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [active]);

  useEffect(() => {
    if (run === 0) return;
    if (motionIsStill()) {
      setStep(4);
      return;
    }
    setStep(0);
    let current = 0;
    let timer = window.setTimeout(function next() {
      current += 1;
      setStep(current);
      if (current < 4) timer = window.setTimeout(next, 750);
    }, 600);
    const stopWatching = onMotionPauseChange(() => {
      if (!motionIsStill()) return;
      window.clearTimeout(timer);
      setStep(4);
    });
    return () => {
      window.clearTimeout(timer);
      stopWatching();
    };
  }, [run]);

  const lines = [
    ["Read the sample library", "03 films"],
    ["Match titles & release years", "02 matches"],
    ["Build the Alien collection", ""],
  ];

  return (
    <div
      className="terminal"
      ref={element}
      role="group"
      aria-label="Illustrative Plex Toolkit collection workflow using sample data"
    >
      <div className="terminal-top">
        <span>
          <i /> plex toolkit
        </span>
        <span>PYTHON / CLI</span>
      </div>
      <div className="terminal-body">
        <p className="terminal-command">
          <b>~</b>collection workflow
        </p>
        <div className="terminal-log">
          {lines.map(([text, detail], index) => (
            <p key={text} className={step > index ? "is-done" : undefined}>
              <span>{step > index ? "✓" : "·"}</span>
              {text}
              {detail && <small>{detail}</small>}
            </p>
          ))}
        </div>
        <div className={`terminal-result${step >= 4 ? " is-done" : ""}`}>
          <span aria-hidden="true">▤</span>
          <div>
            <strong>Alien Collection</strong>
            {/* Both lines share one cell, so the box doesn't grow when the
                longer result appears and push the page. */}
            <p className="terminal-result-text" data-done={step >= 4}>
              <span>Ready to run.</span>
              <span>Alien (1979) · Aliens (1986)</span>
            </p>
          </div>
        </div>
        <div className="terminal-actions">
          <button
            type="button"
            tabIndex={tabIndex}
            disabled={running}
            onClick={() => {
              seen.current = true;
              setRun((count) => count + 1);
            }}
          >
            {running ? "Working…" : step >= 4 ? "Run again" : "Run sample"}
          </button>
          <span>Illustrative run · sample data</span>
        </div>
      </div>
    </div>
  );
}

function ProjectMedia({
  project,
  active,
}: {
  project: Project;
  active: boolean;
}) {
  // Only the selected project mounts a playable recording; the others show
  // their sharing image.
  if (project.previewVideo)
    return active ? (
      <ProjectPreview project={project} />
    ) : (
      <ProjectShareCover project={project} />
    );
  if (project.image)
    return (
      <Image
        className="project-still"
        src={project.image}
        alt={project.imageAlt || ""}
        fill
        sizes="(max-width: 820px) 88vw, 700px"
        draggable={false}
      />
    );
  return <TerminalPreview active={active} tabIndex={active ? undefined : -1} />;
}

export function ProjectIndex() {
  const [active, setActive] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const current = useRef(0);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const dragged = useRef(false);

  const select = useCallback((index: number, spoken = true) => {
    current.current = index;
    setActive(index);
    if (spoken) setAnnouncement(announce(index));
  }, []);

  // Scroll position of a slide, measured from the first one.
  const slideLeft = (index: number) => {
    const slides = track.current?.children;
    if (!slides?.length) return 0;
    return (
      (slides[index] as HTMLElement).offsetLeft -
      (slides[0] as HTMLElement).offsetLeft
    );
  };

  const nearest = () => {
    const element = track.current;
    if (!element) return 0;
    let best = 0;
    let gap = Infinity;
    projects.forEach((_, index) => {
      const distance = Math.abs(slideLeft(index) - element.scrollLeft);
      if (distance < gap) {
        gap = distance;
        best = index;
      }
    });
    return best;
  };

  const go = useCallback(
    (to: number, instant = false) => {
      const element = track.current;
      if (!element) return;
      const index = (to + projects.length) % projects.length;
      element.scrollTo({
        left: slideLeft(index),
        behavior: instant || motionIsStill() ? "instant" : "smooth",
      });
      select(index);
    },
    [select],
  );

  // Native scrolling (swipes, trackpads) selects the project it comes to rest
  // on. Nothing changes mid-swipe: on iPhones, changing the slides while they
  // move makes Safari lose its snap point and stop short or jump.
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let timer = 0;
    let touching = false;
    const settle = () => {
      if (touching || element.dataset.dragging) return;
      const index = nearest();
      if (index !== current.current) select(index);
      // If the snap stopped short, finish it.
      const left = slideLeft(index);
      if (Math.abs(element.scrollLeft - left) > 1)
        element.scrollTo({
          left,
          behavior: motionIsStill() ? "instant" : "smooth",
        });
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 120);
    };
    const touchStart = () => {
      touching = true;
      window.clearTimeout(timer);
    };
    const touchEnd = () => {
      touching = false;
      wait();
    };
    element.addEventListener("scroll", wait, { passive: true });
    element.addEventListener("touchstart", touchStart, { passive: true });
    element.addEventListener("touchend", touchEnd, { passive: true });
    element.addEventListener("touchcancel", touchEnd, { passive: true });
    return () => {
      window.clearTimeout(timer);
      element.removeEventListener("scroll", wait);
      element.removeEventListener("touchstart", touchStart);
      element.removeEventListener("touchend", touchEnd);
      element.removeEventListener("touchcancel", touchEnd);
    };
  }, [select]);

  // Mouse drag, like the earlier carousel. A flick past 60 px moves one
  // project; a smaller nudge settles back.
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let drag: { x: number; left: number; start: number } | null = null;
    const down = (event: PointerEvent) => {
      dragged.current = false;
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag = {
        x: event.clientX,
        left: element.scrollLeft,
        start: current.current,
      };
    };
    const move = (event: PointerEvent) => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      if (!dragged.current && Math.abs(dx) > 6) {
        dragged.current = true;
        element.dataset.dragging = "true";
      }
      if (dragged.current) element.scrollLeft = drag.left - dx;
    };
    const up = (event: PointerEvent) => {
      if (!drag) return;
      const { start } = drag;
      const dx = event.clientX - drag.x;
      drag = null;
      if (!dragged.current) return;
      delete element.dataset.dragging;
      const reached = nearest();
      const next =
        Math.abs(dx) <= 60
          ? start
          : dx < 0
            ? Math.max(start + 1, reached)
            : Math.min(start - 1, reached);
      go(Math.max(0, Math.min(projects.length - 1, next)));
    };
    // A drag should not also count as a click on a link or preview.
    const click = (event: MouseEvent) => {
      if (!dragged.current) return;
      event.preventDefault();
      event.stopPropagation();
      dragged.current = false;
    };
    element.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    element.addEventListener("click", click, true);
    return () => {
      element.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      element.removeEventListener("click", click, true);
    };
  }, [go]);

  // Keep the selected project aligned when the layout width changes.
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      element.scrollTo({
        left: slideLeft(current.current),
        behavior: "instant",
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Links such as #project-juicy-golden open that project.
  useEffect(() => {
    const fromHash = () => {
      const index = projects.findIndex(
        (project) => `#project-${project.id}` === window.location.hash,
      );
      if (index < 0) return;
      go(index, true);
      document
        .getElementById("work")
        ?.scrollIntoView({ behavior: "instant", block: "start" });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [go]);

  const choose = (index: number) => {
    go(index);
    // On phones the list sits below the previews: bring the preview back up.
    const preview = stage.current;
    if (
      preview &&
      window.matchMedia("(max-width: 820px)").matches &&
      preview.getBoundingClientRect().top < 0
    )
      // Wait a frame for the new selection to render: Safari stops a smooth
      // scroll that starts before the slide heights change.
      requestAnimationFrame(() =>
        preview.scrollIntoView({
          block: "start",
          behavior: motionIsStill() ? "instant" : "smooth",
        }),
      );
  };

  const rowKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const to = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: projects.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = (to + projects.length) % projects.length;
    rows.current[next]?.focus();
    go(next);
  };

  return (
    <div className="project-index">
      <ol className="project-list" aria-label="Choose a project">
        {projects.map((project, index) => (
          <li key={project.id}>
            <button
              ref={(button) => {
                rows.current[index] = button;
              }}
              className="project-row"
              type="button"
              aria-current={index === active}
              onClick={() => choose(index)}
              onKeyDown={(event) => rowKey(event, index)}
            >
              <span className="row-number">{project.number}</span>
              <span className="row-name">
                {project.name}
                <span className="row-cursor" aria-hidden="true">
                  _
                </span>
              </span>
              <span className="row-category">{project.category}</span>
            </button>
          </li>
        ))}
      </ol>
      <div
        className="project-stage"
        ref={stage}
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected projects"
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          go(current.current + (event.key === "ArrowRight" ? 1 : -1));
        }}
      >
        <div className="project-track" ref={track}>
          {projects.map((project, index) => {
            const isActive = index === active;
            const tabIndex = isActive ? undefined : -1;
            return (
              <div
                key={project.id}
                className={`project-slide${isActive ? " is-active" : ""}`}
                role="group"
                aria-roledescription="slide"
                aria-label={announce(index)}
                aria-hidden={isActive ? undefined : true}
                onClick={() => {
                  if (!isActive) go(index);
                }}
              >
                <h3 className="sr-only">{project.name}</h3>
                <div
                  className={`project-media${project.image && !project.previewVideo ? " is-screenshot" : ""}`}
                >
                  <ProjectMedia project={project} active={isActive} />
                </div>
                <div className="project-text">
                  <div>
                    <p className="project-description">{project.description}</p>
                    {project.contribution && (
                      <p className="project-contribution">
                        {project.contribution}
                      </p>
                    )}
                    {project.technologies && (
                      <ul
                        className="project-technologies"
                        aria-label="Technologies"
                      >
                        {project.technologies.map((technology) => (
                          <li key={technology}>{technology}</li>
                        ))}
                      </ul>
                    )}
                    {project.note && (
                      <p className="project-note">{project.note}</p>
                    )}
                  </div>
                  <div className="project-links">
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        tabIndex={tabIndex}
                      >
                        Visit site
                        <span className="link-arrow" aria-hidden="true">
                          ↗
                        </span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                    {project.source && (
                      <a
                        className={project.url ? "is-secondary" : undefined}
                        href={project.source}
                        target="_blank"
                        rel="noreferrer"
                        tabIndex={tabIndex}
                      >
                        Source code
                        <span className="link-arrow" aria-hidden="true">
                          ↗
                        </span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="stage-nav">
          <button
            type="button"
            aria-label="Previous project"
            onClick={() => go(current.current - 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="m14 6-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next project"
            onClick={() => go(current.current + 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="m10 6 6 6-6 6" />
            </svg>
          </button>
          <span className="stage-count" aria-hidden="true">
            {pad(active + 1)} / {pad(projects.length)}
          </span>
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>
        </div>
      </div>
    </div>
  );
}
