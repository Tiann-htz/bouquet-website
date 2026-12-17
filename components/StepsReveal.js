"use client";

import { useEffect } from "react";

// Plays the "How it works" chain once, the first time each step scrolls into view:
// pin drops, string runs to the next pin, card swings and settles. Nothing is hidden until
// this runs, so with no JavaScript (or reduced motion) the steps just show as normal.
export default function StepsReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const items = [...document.querySelectorAll("[data-step]")];
    // Steps already on screen (for example when opening /#how) are left alone, so nothing blinks.
    const waiting = items.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9);
    if (!waiting.length) return;
    waiting.forEach((el) => el.classList.add("step-pending"));

    const io = new IntersectionObserver(
      (entries) => {
        // Steps that arrive together (one row) play left to right; a step that arrives alone plays at once.
        const seen = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => items.indexOf(a.target) - items.indexOf(b.target));
        seen.forEach((e, k) => {
          e.target.style.setProperty("--i", k);
          e.target.classList.remove("step-pending");
          e.target.classList.add("step-in");
          io.unobserve(e.target);
        });
      },
      { threshold: 0.35, rootMargin: "0px 0px -6% 0px" }
    );
    waiting.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      waiting.forEach((el) => el.classList.remove("step-pending"));
    };
  }, []);

  return null;
}
