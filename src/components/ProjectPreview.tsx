"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";

export function ProjectShareCover({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  const useShare = project.shareImage && !failed;

  return (
    <div className="project-preview project-share-cover">
      <Image
        src={useShare ? project.shareImage! : project.image!}
        alt={useShare ? project.shareImageAlt || "" : project.imageAlt || ""}
        fill
        sizes="(max-width: 760px) 85vw, 900px"
        draggable={false}
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function ProjectPreview({ project }: { project: Project }) {
  const video = useRef<HTMLVideoElement>(null);
  const requested = useRef(false);
  const requestId = useRef(0);
  const autoStarted = useRef(false);
  const firstFrame = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);

  const pause = useCallback(() => {
    requestId.current += 1;
    requested.current = false;
    video.current?.pause();
    setPlaying(false);
  }, []);

  const play = useCallback(
    (automatic = false) => {
      const element = video.current;
      if (
        !element ||
        failed ||
        document.documentElement.hasAttribute("data-motion-paused") ||
        (automatic &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      )
        return;
      requested.current = true;
      const attempt = ++requestId.current;
      if (!element.getAttribute("src")) element.src = project.previewVideo!;
      element.muted = true;
      void element.play().catch(() => {
        if (requested.current && attempt === requestId.current) pause();
      });
    },
    [failed, pause, project.previewVideo],
  );

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 760px), (hover: none)");
    let inView = false;
    const startMobile = () => {
      if (
        inView &&
        mobile.matches &&
        !autoStarted.current &&
        !failed &&
        !motion.matches &&
        !document.hidden &&
        !document.documentElement.hasAttribute("data-motion-paused")
      ) {
        autoStarted.current = true;
        play(true);
      }
    };
    const visibility = () => {
      if (document.hidden) pause();
    };
    const reduce = () => {
      if (motion.matches) pause();
    };
    const syncPause = () => {
      const paused =
        document.documentElement.hasAttribute("data-motion-paused");
      setMotionPaused(paused);
      if (paused) pause();
      else startMobile();
    };
    syncPause();
    const settings = new MutationObserver(syncPause);
    settings.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion-paused"],
    });
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        if (!inView) pause();
        else startMobile();
      },
      { threshold: [0, 0.5] },
    );
    visibilityObserver.observe(element);
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", reduce);
    mobile.addEventListener("change", startMobile);
    return () => {
      requested.current = false;
      if (firstFrame.current !== null)
        element.cancelVideoFrameCallback(firstFrame.current);
      element.pause();
      settings.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", reduce);
      mobile.removeEventListener("change", startMobile);
    };
  }, [failed, pause, play]);

  return (
    <div
      className={`project-preview${revealed && !failed ? " is-revealed" : ""}`}
      onPointerEnter={(event) => {
        if (
          event.pointerType === "mouse" &&
          !window.matchMedia("(max-width: 760px), (hover: none)").matches
        )
          play(true);
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          !window.matchMedia("(max-width: 760px), (hover: none)").matches
        ) {
          pause();
          if (firstFrame.current !== null && video.current) {
            video.current.cancelVideoFrameCallback(firstFrame.current);
            firstFrame.current = null;
          }
          setRevealed(false);
        }
      }}
    >
      <Image
        src={project.image!}
        alt={project.imageAlt || ""}
        fill
        sizes="(max-width: 760px) 85vw, 900px"
        draggable={false}
      />
      <video
        ref={video}
        className="project-preview-video"
        poster={project.image}
        preload="none"
        muted
        playsInline
        loop
        width={1280}
        height={720}
        aria-hidden="true"
        hidden={failed}
        onPlaying={() => {
          if (!requested.current || document.hidden) pause();
          else {
            setPlaying(true);
            const element = video.current;
            if (element && !revealed && firstFrame.current === null) {
              firstFrame.current = element.requestVideoFrameCallback(() => {
                firstFrame.current = null;
                if (requested.current) setRevealed(true);
              });
            }
          }
        }}
        onPause={() => setPlaying(false)}
        onError={() => {
          pause();
          setFailed(true);
        }}
      />
      <div className="project-preview-cover" aria-hidden="true">
        <ProjectShareCover project={project} />
      </div>
      <button
        className="project-preview-toggle"
        type="button"
        disabled={failed || motionPaused}
        onClick={() => {
          if (requested.current) pause();
          else play();
        }}
        onBlur={pause}
        onKeyDown={(event) => {
          if (event.key === "Escape") pause();
        }}
      >
        {failed
          ? "Preview unavailable"
          : motionPaused
            ? "Motion paused"
            : playing
              ? "Pause preview"
              : "Play preview"}
        {/* Names the project while keeping the visible words first. */}
        <span className="sr-only">: {project.name}</span>
      </button>
    </div>
  );
}
