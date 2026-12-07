"use client";

import { useEffect, useRef, useState } from "react";
import { motionIsStill } from "@/components/motion";

// Large matteoc.dev wordmark that closes the page. CSS sizes it to the page
// width; it rises into place once, when first scrolled to.
export function SignOff() {
  const mark = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"rest" | "armed" | "in">("rest");

  useEffect(() => {
    const element = mark.current;
    if (!element || motionIsStill()) return;
    // Already on screen: leave it where it is rather than make it jump.
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    setState("armed");
    // Watch the clipping box: the waiting wordmark is hidden inside it.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("in");
        observer.disconnect();
      },
      { threshold: 0.3 },
    );
    observer.observe(element.parentElement ?? element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="signoff page-width">
      <p
        ref={mark}
        className="signoff-mark"
        data-state={state}
        aria-hidden="true"
      >
        matteoc<span>.</span>dev
      </p>
    </div>
  );
}
