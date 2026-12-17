"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const LEAVE_MS = 320; // how long the landing page takes to fade out before we move on

// Landing page only. When someone taps a link to /create, the page fades (and softly blurs on bigger screens)
// right away, so the tap feels answered even if /create takes a moment to load. If the wait is long, a small
// pulsing logo shows. The look lives in landing.css (html.is-leaving). With reduced motion this does nothing.
export default function LeaveTransition() {
  const router = useRouter();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    let goTimer;
    let giveUpTimer;

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest('a[href="/create"]') : null;
      if (!a || (a.target && a.target !== "_self")) return;
      // Capture phase + stopPropagation: we run before Next's own Link handler, which would navigate right away.
      e.preventDefault();
      e.stopPropagation();
      if (root.classList.contains("is-leaving")) return;
      root.classList.add("is-leaving");
      goTimer = setTimeout(() => router.push("/create"), LEAVE_MS);
      // If the next page never arrives (error, offline), bring the landing page back instead of leaving it blank.
      giveUpTimer = setTimeout(() => root.classList.remove("is-leaving"), 10000);
    };
    // Coming back from the browser's back-forward cache must never show a faded page.
    const onShow = (e) => {
      if (e.persisted) root.classList.remove("is-leaving");
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onShow);
      clearTimeout(goTimer);
      clearTimeout(giveUpTimer);
      root.classList.remove("is-leaving");
    };
  }, [router]);

  return (
    <div className="leave-loader" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <span className="leave-loader-logo grid h-20 w-20 place-items-center rounded-full bg-white shadow-[0_10px_30px_-8px_rgba(190,24,88,0.35)] ring-1 ring-rose-100">
        <img src="/logo.png" alt="" width={56} height={56} className="h-14 w-14" />
      </span>
    </div>
  );
}
