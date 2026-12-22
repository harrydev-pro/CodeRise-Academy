import { useEffect, useLayoutEffect, useRef } from "react";

// Landing page scroll reveal. Elements marked data-reveal (one block) or data-reveal-stagger
// (its children, one after another) animate in once, the first time they scroll into view.
//
// Content is never hidden unless this hook is running: the hiding styles only apply under the
// .reveal-ready class, which is added here after the browser confirms it supports
// IntersectionObserver and the visitor has not asked for reduced motion. If JavaScript is slow,
// fails, or motion is reduced, everything simply shows.
//
// `deps` re-scans the container when content arrives later (for example programs loading).
export function useRevealOnScroll(deps = []) {
  const containerRef = useRef(null);
  const observerRef = useRef(null);

  // Layout effect: hide before the first paint, so nothing flashes and then disappears.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || typeof IntersectionObserver === "undefined") return undefined;

    function reveal(element) {
      element.classList.add("is-visible");
      observer.unobserve(element);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) reveal(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    observerRef.current = observer;
    container.classList.add("reveal-ready");

    // A fast scroll (End key, a long fling, a link to the footer) can jump right over a block,
    // so the observer never sees it. After each scroll, show anything that is now above the
    // bottom of the screen, so nothing stays hidden behind the reader.
    let frame = 0;
    function revealPassed() {
      frame = 0;
      const limit = window.innerHeight;
      container
        .querySelectorAll("[data-reveal]:not(.is-visible), [data-reveal-stagger]:not(.is-visible)")
        .forEach((element) => {
          if (element.getBoundingClientRect().top < limit) reveal(element);
        });
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(revealPassed);
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      observerRef.current = null;
      container.classList.remove("reveal-ready");
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const observer = observerRef.current;
    if (!container || !observer) return;
    container
      .querySelectorAll("[data-reveal]:not(.is-visible), [data-reveal-stagger]:not(.is-visible)")
      .forEach((element) => observer.observe(element));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return containerRef;
}
