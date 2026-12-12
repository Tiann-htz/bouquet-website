"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import "./gift-loader.css";

// ─────────────────────────────────────────────────────────────────────────────
// The "Bouquet of Love" cover that sits on top of /view and /view/[id] while the gift is getting ready.
//
// - It lives in app/view/layout.js, so it is part of the very first HTML (it shows before any JavaScript runs)
//   and it is not rebuilt when the page underneath swaps from "loading" to the real gift: its animations never restart.
// - It is deliberately light: just the logo, the title and the progress bar (no floating hearts, orbs or grain), and the
//   floating hearts of the page underneath are switched off while the cover is up. Phones froze when all of it ran together.
// - It lifts only when the gift is ready: the bouquet data has arrived, the fonts are ready and the photos are downloaded.
//   It also stays at least MIN_MS, so a fast connection still gets a calm moment instead of a flash.
// - When it lifts, the cover simply fades out, so the "Open the gift" card is revealed underneath.
// ─────────────────────────────────────────────────────────────────────────────

const MIN_MS = 2900; // shortest time the cover stays (from when the page started loading): long enough to see it all, not a flash
const MAX_MS = 15000; // safety net: never keep the visitor waiting behind a cover forever
const LEAVE_MS = 1600; // how long the lift animation takes (a little longer than the slowest part in gift-loader.css)

const GiftLoaderContext = createContext({ markReady: () => {} });

// BouquetView calls this once the gift can be shown.
export function useGiftLoader() {
  return useContext(GiftLoaderContext);
}

export function GiftLoaderShell({ children }) {
  const [phase, setPhase] = useState("loading"); // loading -> leaving -> gone
  const done = useRef(false);
  const timers = useRef([]);

  const leave = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setPhase("leaving");
    timers.current.push(setTimeout(() => setPhase("gone"), LEAVE_MS));
  }, []);

  const markReady = useCallback(() => {
    if (done.current) return;
    const wait = Math.max(0, MIN_MS - performance.now()); // performance.now() = time since the page started loading
    timers.current.push(setTimeout(leave, wait));
  }, [leave]);

  useEffect(() => {
    const list = timers.current;
    list.push(setTimeout(leave, Math.max(0, MAX_MS - performance.now())));
    return () => list.forEach(clearTimeout);
  }, [leave]);

  // While the cover is up (even while it fades), the page's floating hearts are switched off (see .gift-loading in gift-loader.css).
  useEffect(() => {
    const root = document.documentElement;
    if (phase === "gone") root.classList.remove("gift-loading");
    else root.classList.add("gift-loading");
    return () => root.classList.remove("gift-loading");
  }, [phase]);

  const value = useMemo(() => ({ markReady }), [markReady]);

  return (
    <GiftLoaderContext.Provider value={value}>
      {children}
      {phase !== "gone" && <GiftLoader leaving={phase === "leaving"} />}
    </GiftLoaderContext.Provider>
  );
}

function GiftLoader({ leaving }) {
  return (
    <div className={`gl-root${leaving ? " gl-leaving" : ""}`} role="status" aria-live="polite" aria-label="Getting your gift ready">
      <div className="gl-bg" aria-hidden="true" />

      <div className="gl-content">
        <div className="gl-badge" aria-hidden="true">
          <span className="gl-disc">
            <img src="/logo.png" alt="" width={160} height={160} decoding="async" fetchPriority="high" />
          </span>
        </div>

        <p className="gl-title font-script">Bouquet of Love</p>

        <span className="gl-bar" aria-hidden="true">
          <i />
        </span>
      </div>
    </div>
  );
}