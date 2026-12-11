"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import "./gift-loader.css";

// ─────────────────────────────────────────────────────────────────────────────
// The "A gift for you" cover that sits on top of /view and /view/[id] while the gift is getting ready.
//
// - It lives in app/view/layout.js, so it is part of the very first HTML (it shows before any JavaScript runs)
//   and it is not rebuilt when the page underneath swaps from "loading" to the real gift: its animations never restart.
// - All the motion is plain CSS (see gift-loader.css), so it stays smooth even while the browser is busy.
// - It lifts only when the gift is ready: the bouquet data has arrived, the fonts are ready and the photos are downloaded.
//   It also stays at least MIN_MS, so a fast connection still gets a calm moment instead of a flash.
// - When it lifts, the cover fades and un-blurs, so the "Open the gift" card comes into focus underneath.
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

  const value = useMemo(() => ({ markReady }), [markReady]);

  return (
    <GiftLoaderContext.Provider value={value}>
      {children}
      {phase !== "gone" && <GiftLoader leaving={phase === "leaving"} />}
    </GiftLoaderContext.Provider>
  );
}

// Little hearts drifting up. Fixed numbers (not Math.random), so the server and the browser draw exactly the same thing.
// Negative delays mean they are already floating when the page appears.
const HEARTS = [
  { left: "6%", size: 14, dur: 13, delay: -2 },
  { left: "17%", size: 22, dur: 17, delay: -9 },
  { left: "29%", size: 12, dur: 12, delay: -5 },
  { left: "41%", size: 18, dur: 15, delay: -12 },
  { left: "56%", size: 13, dur: 14, delay: -7 },
  { left: "67%", size: 24, dur: 18, delay: -3 },
  { left: "79%", size: 15, dur: 13, delay: -10 },
  { left: "90%", size: 19, dur: 16, delay: -6 },
];

const MESSAGES = ["Picking the flowers…", "Tying the ribbon…", "Sealing the envelope…"];

function GiftLoader({ leaving }) {
  return (
    <div className={`gl-root${leaving ? " gl-leaving" : ""}`} role="status" aria-live="polite" aria-label="Getting your gift ready">
      <div className="gl-bg" aria-hidden="true">
        <span className="gl-orb gl-orb-a" />
        <span className="gl-orb gl-orb-b" />
        <span className="gl-orb gl-orb-c" />
        {HEARTS.map((h, i) => (
          <span
            key={i}
            className="gl-heart"
            style={{ left: h.left, width: h.size, height: h.size, animationDuration: `${h.dur}s`, animationDelay: `${h.delay}s` }}
          >
            <svg viewBox="0 0 24 24" width="100%" height="100%" focusable="false">
              <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6 5c2 0 3.4 1.1 4 2.2C10.6 6.1 12 5 14 5c3.3 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z" fill="currentColor" />
            </svg>
          </span>
        ))}
        <span className="gl-grain" />
      </div>

      <div className="gl-content">
        <div className="gl-badge" aria-hidden="true">
          <span className="gl-ring gl-ring-1" />
          <span className="gl-ring gl-ring-2" />
          <span className="gl-disc">
            <img src="/logo.png" alt="" width={160} height={160} decoding="async" fetchPriority="high" />
          </span>
        </div>

        <p className="gl-title font-script">A gift for you</p>

        <p className="gl-msgs font-[family-name:var(--font-ui)]" aria-hidden="true">
          {MESSAGES.map((m) => (
            <span key={m} className="gl-msg">
              {m}
            </span>
          ))}
        </p>

        <span className="gl-bar" aria-hidden="true">
          <i />
        </span>
      </div>
    </div>
  );
}
