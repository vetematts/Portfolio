// Motion is "still" when the visitor prefers reduced motion or has paused it
// with the footer control (BackgroundRain sets data-motion-paused on <html>).
export function motionIsStill() {
  return (
    document.documentElement.hasAttribute("data-motion-paused") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

// Calls back whenever the footer control pauses or resumes motion.
export function onMotionPauseChange(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion-paused"],
  });
  return () => observer.disconnect();
}
