"use client";
import { useEffect, useState } from "react";
import { SITE_NAME } from "@/lib/site";
import { diagStage } from "@/lib/viewDiag";

// Loader shown first when someone opens a gift link: the logo on a white circle and the site name, nothing else.
// It lives in its own file on purpose: the gift (background, envelope card, bouquet) is NOT built while the loader shows.
// The flow is:
//   loading  -> the loader is on screen; the gift data is being fetched (BouquetView renders nothing yet)
//   mounting -> data is here, the minimum time has passed and the logo is loaded: the gift is mounted under the still opaque loader
//   leaving  -> the loader fades out (the closed card fades in at the same time, see .gift-card-in in globals.css)
//   done     -> the loader is removed from the page

const MIN_SHOW_MS = 1300; // the loader stays at least this long, so it never just flashes by on a fast connection
const MOUNT_MS = 120; // lets the gift paint its first frame before the fade starts
const FADE_MS = 500;

// The picture itself. Also used as the Suspense fallback of the view pages, so there is no blank screen before the page is ready.
export function LoaderScreen({ leaving = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${SITE_NAME}`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 px-4 transition-opacity ease-out motion-reduce:transition-none sm:gap-5 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ background: "radial-gradient(circle at top, #ffe4ec 0%, #fff7f5 55%)", transitionDuration: `${FADE_MS}ms` }}
    >
      <div className="gift-loader-logo flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-[0_10px_30px_-8px_rgba(190,24,88,0.35)] ring-1 ring-rose-100 sm:h-24 sm:w-24 md:h-28 md:w-28">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" width={160} height={160} decoding="async" className="block h-14 w-14 sm:h-16 sm:w-16 md:h-20 md:w-20" draggable={false} />
      </div>
      {/* Same brand mark as the landing page: small caps, wide spacing, a thin line on each side. */}
      <p className="flex items-center gap-3 font-[family-name:var(--font-ui)] text-sm font-semibold uppercase tracking-[0.32em] text-rose-700 sm:text-base md:text-lg">
        <span className="h-px w-8 bg-rose-300 sm:w-12 md:w-16" aria-hidden="true" />
        {SITE_NAME}
        <span className="h-px w-8 bg-rose-300 sm:w-12 md:w-16" aria-hidden="true" />
      </p>
    </div>
  );
}

// `ready` = the gift data has arrived (a bouquet, or null when it was not found). `onMount` = tells the page to build the gift now.
export default function GiftLoader({ ready, onMount, preload = [] }) {
  const [phase, setPhase] = useState("loading");
  const [minDone, setMinDone] = useState(false);
  const [logoReady, setLogoReady] = useState(false);
  const [extraReady, setExtraReady] = useState(false);
  const preloadKey = preload.filter(Boolean).join("|");

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setMinDone(true), reduce ? 300 : MIN_SHOW_MS);
    // wait for the logo too, so the loader never fades away with an empty circle
    const img = new Image();
    img.onload = img.onerror = () => setLogoReady(true);
    img.src = "/logo.png";
    return () => clearTimeout(timer);
  }, []);

  // Images the gift needs right away (for example the baked envelope pattern): loaded while the loader shows, so they do not pop in later.
  // Starts once the gift data is here (only then we know which ones). A slow network never holds the loader more than 4 s.
  useEffect(() => {
    if (!ready) return;
    const urls = preloadKey ? preloadKey.split("|") : [];
    if (!urls.length) {
      setExtraReady(true);
      return;
    }
    const cap = setTimeout(() => setExtraReady(true), 4000);
    Promise.all(
      urls.map(
        (u) =>
          new Promise((res) => {
            const im = new Image();
            im.onload = im.onerror = res;
            im.src = u;
          })
      )
    ).then(() => {
      clearTimeout(cap);
      setExtraReady(true);
    });
    return () => clearTimeout(cap);
  }, [ready, preloadKey]);

  useEffect(() => {
    if (phase !== "loading" || !ready || !minDone || !logoReady || !extraReady) return;
    diagStage("loader-done-building-gift");
    setPhase("mounting");
    onMount();
  }, [phase, ready, minDone, logoReady, extraReady, onMount]);

  useEffect(() => {
    if (phase === "mounting") {
      const t = setTimeout(() => setPhase("leaving"), MOUNT_MS);
      return () => clearTimeout(t);
    }
    if (phase === "leaving") {
      const t = setTimeout(() => setPhase("done"), FADE_MS + 60);
      return () => clearTimeout(t);
    }
  }, [phase]);

  if (phase === "done") return null;
  return <LoaderScreen leaving={phase === "leaving"} />;
}
