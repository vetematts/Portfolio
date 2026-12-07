"use client";

import { useEffect, useRef, useState } from "react";
import { motionIsStill } from "@/components/motion";

// ASCII only, so a monospace label keeps its width while it decodes.
const glyphs = "01<>/{}[]=+*#%&$;:";

// Shows the text resolving from code characters once, the first time it is
// seen. Decorative: pair it with screen-reader text.
export function DecodeText({ text }: { text: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);

  useEffect(() => {
    const target = element.current;
    if (!target) return;
    let timer = 0;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (motionIsStill()) return;
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / 700);
          setShown(
            [...text]
              .map((character, index) =>
                character === " " || index / text.length < progress
                  ? character
                  : glyphs[Math.floor(Math.random() * glyphs.length)],
              )
              .join(""),
          );
          if (progress < 1)
            timer = window.setTimeout(() => {
              frame = requestAnimationFrame(tick);
            }, 45);
          else setShown(text);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [text]);

  return (
    <span ref={element} aria-hidden="true">
      {shown}
    </span>
  );
}
