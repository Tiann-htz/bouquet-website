"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, MotionConfig, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import Bouquet, { EXTRA_IMAGES } from "@/components/Bouquet";
import AnimatedEnvelope from "@/components/AnimatedEnvelope";
import { Background, BACKGROUNDS } from "@/components/Backgrounds";
import LetterPages, { LetterWrite } from "@/components/LetterPages";
import { Gift, Mic, X } from "lucide-react";
import Button3D from "@/components/Button3D";
import SiteCredit from "@/components/SiteCredit";
import GiftLoader from "@/components/GiftLoader";
import { MUSIC, ENVELOPES } from "@/lib/data";
import { detectTier, lowerTier, measureTier } from "@/lib/perf";
import { diagDone, diagStage } from "@/lib/viewDiag";

// Shows one bouquet. `data` is undefined while it loads, null when it was not found, or the bouquet.
function ViewInner({ data }) {
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState(false);
  const [giftMounted, setGiftMounted] = useState(false); // the heavy bouquet + photos are only built after the tap (a phone with other apps open could not carry them at page load)
  const [showLetter, setShowLetter] = useState(false);
  const [step, setStep] = useState(0); // envelope: 0 = closed, 1 = flap open, 2 = letter slid out (CSS animates between steps)
  const timers = useRef([]);
  const builtRef = useRef(false); // the bouquet is built step by step (see progressive in Bouquet.js); the reveal waits for it
  const afterBuilt = useRef(null);
  const onBuilt = useCallback(() => {
    // two frames + a moment so the last step is painted BEFORE the reveal (otherwise that paint lands on the first frame of the bloom)
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        setTimeout(() => {
          builtRef.current = true;
          const f = afterBuilt.current;
          afterBuilt.current = null;
          f?.();
        }, 80),
      ),
    );
  }, []);
  const audioRef = useRef(null);
  const miniRef = useRef(null);
  const miniTimer = useRef(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0, scale: 0.25, rotate: 6, dur: 0.35 });
  const [miniHidden, setMiniHidden] = useState(false); // the mini envelope is hidden from the tap until the letter has shrunk back onto it
  const [cardGone, setCardGone] = useState(false); // the closed card has faded out and is removed (see below)
  const [bloomDone, setBloomDone] = useState(false); // the bloom has finished: drop its GPU layers (see .bloom-done in globals.css)
  const [musicOff, setMusicOff] = useState(false); // the visitor paused the music with the button
  const [tier, setTier] = useState(detectTier); // how heavy the animations may be on this device: "low" | "mid" | "high" (see lib/perf.js)
  const lite = tier === "low"; // lightest version: still background, the bouquet is one single layer, simple photos
  const hasData = data !== undefined && data !== null;
  // An extra (animal sticker) stands at the bottom right of the bouquet, which is where the mini envelope normally sits. So with an
  // extra the envelope moves to the other side: bottom left of the bouquet on desktop, bottom middle (below the wrapper) on a phone,
  // and the photos use their own slot sets (see EXTRA_SLOTS) that leave both bottom spots free.
  const hasExtra = !!(data?.extra && EXTRA_IMAGES[data.extra]);
  // fillers are now transparent PNGs (see Bouquet.js), so every tier shows all of them
  const shownFillers = data?.fillers ?? true;
  // A short CPU speed test once the page has shown: a slow phone is moved to a lighter tier (it only ever goes down).
  useEffect(() => (hasData ? measureTier((measured) => setTier((cur) => lowerTier(cur, measured))) : undefined), [hasData]);
  // the gift (or the "not found" page) is mounted: after two painted frames tell the diagnostics that it showed
  useEffect(() => {
    diagStage("gift-mounted");
    let b = 0;
    const a = requestAnimationFrame(() => (b = requestAnimationFrame(diagDone)));
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, []);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  // Where the mini envelope sits, as a transform that moves the letter (centered on the screen) onto it:
  // x / y = how far its center is from the screen center, scale = envelope width / letter width, rotate = the envelope's tilt.
  // The letter width here is the same formula LetterViewer uses (w-[min(92vw,30rem)]). Keep the two in step.
  const originOf = () => {
    const el = miniRef.current;
    const r = el?.getBoundingClientRect();
    if (!r) return { x: 0, y: window.innerHeight * 0.3, scale: 0.25, rotate: 6, dur: 0.35 };
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return { x: 0, y: 0, scale: 1, rotate: 0, dur: 0.25, plain: true };
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const letterW = Math.min(0.92 * window.innerWidth, 30 * rem);
    return {
      x: r.left + r.width / 2 - window.innerWidth / 2,
      y: r.top + r.height / 2 - window.innerHeight / 2,
      scale: el.offsetWidth / letterW || 0.25,
      rotate: 6,
      dur: tier === "low" ? 0.24 : 0.35,
    };
  };
  const openLetter = () => {
    clearTimeout(miniTimer.current);
    setOrigin(originOf());
    setMiniHidden(true);
    setLetterOpen(true);
  };
  const closeLetter = useCallback(() => {
    const o = originOf();
    setOrigin(o);
    setLetterOpen(false);
    // show the mini envelope while the letter is still on top of it (at 70% of the shrink); the letter then fades away over it
    clearTimeout(miniTimer.current);
    miniTimer.current = setTimeout(() => setMiniHidden(false), o.plain ? 0 : o.dur * 700);
  }, [tier]);

  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.play().catch(() => {});
      setMusicOff(false);
    } else {
      a.pause();
      setMusicOff(true);
    }
  }

  function open() {
    if (opening) return;
    setOpening(true);
    setGiftMounted(true); // build the hidden bouquet + photos now, BEFORE the envelope animation starts (see below)

    // music starts only after the first tap (browser autoplay rule)
    const track = MUSIC.find((m) => m.id === data.music);
    if (track?.src) {
      const a = new Audio(track.src);
      a.loop = true;
      a.volume = 0.6;
      a.play().catch(() => {});
      audioRef.current = a;
    }

    // how long the bloom takes: one soft fade in the lightest tier, otherwise the flowers pop up one after another
    const bloomMs = lite ? 600 : 0.4 * 1000 + (data.flowers?.length || 0) * 180;
    const finish = () => {
      setOpened(true);
      timers.current.push(setTimeout(() => setCardGone(true), bloomMs + 1700)); // after the letter has popped up (it covers the page), so removing the card is not seen as a hitch
      timers.current.push(setTimeout(() => setBloomDone(true), bloomMs + 1050));
      timers.current.push(setTimeout(() => setShowLetter(true), bloomMs + 800));
      timers.current.push(setTimeout(openLetter, bloomMs + 1000));
    };

    // on a slow phone the bouquet may still be building when the envelope animation ends: the reveal then waits for it
    const finishWhenBuilt = () => (builtRef.current ? finish() : (afterBuilt.current = finish));

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finishWhenBuilt();
      return;
    }

    // 1) the flap opens, 2) the letter card slides up, 3) the bouquet blooms.
    // Each step only flips a value: the envelope layers animate with CSS transforms (see AnimatedEnvelope).
    const begin = () => {
      setStep(1);
      timers.current.push(setTimeout(() => setStep(2), 800));
      timers.current.push(setTimeout(finishWhenBuilt, 800 + 800 + 350));
    };
    // The heavy bouquet is built right after the tap. Start the envelope animation only once that has been painted (two animation frames,
    // so it adapts to the speed of the phone). Building it in the middle of the animation was the lag.
    requestAnimationFrame(() => requestAnimationFrame(() => timers.current.push(setTimeout(begin, 120))));
  }

  if (data === undefined) return null;
  if (!data) return <GiftNotFound />;


  const bgDef = BACKGROUNDS.find((b) => b.id === data.background) || BACKGROUNDS[0];
  const bgColor = data.bgColor || bgDef.colors[0];
  const envDef = ENVELOPES.find((e) => e.id === data.envelope) || ENVELOPES[0];
  const envColor = envDef.id === "plain" ? data.envColor || envDef.color : envDef.color;

  // the envelope is drawn in a fixed box; the flap and letter move outside it (overflow is visible)

  return (
    <>
      <div className="fixed inset-0 z-0">
        <Background id={bgDef.id} color={bgColor} uid="view-bg" layout="auto" animate={!lite} maxHearts={tier === "mid" ? 5 : 11} />
      </div>
      {/* The credit sits at the very bottom of this wrapper, i.e. at the bottom of the page (not fixed to the screen, so it never floats with the music button). */}
      <div className="relative">
      <main
        className={`relative z-10 mx-auto flex min-h-screen flex-col items-center justify-center gap-6 overflow-x-clip px-5 pb-20 pt-10 text-center md:h-dvh md:min-h-0 md:overflow-hidden md:py-4 ${
          opened ? "max-w-7xl" : "max-w-xl"
        }`}
      >
        {/* Closed card: fades out with plain CSS once the gift is opened, and is removed (cardGone) after the letter has popped up: its envelope drawing is thousands of DOM nodes that the page flip does not need. */}
        {!cardGone && (
        <div
          className={`gift-card-in flex w-[min(21.5rem,100%)] flex-col items-center rounded-[2rem] bg-gradient-to-b from-[#fffbf8] via-[#fff3f5] to-[#ffe6ee] px-6 pb-7 pt-8 shadow-[0_28px_64px_-14px_rgba(15,5,35,0.6),0_6px_16px_rgba(15,5,35,0.18)] ring-1 ring-white/70 transition-[opacity,transform,visibility] duration-500 ${
            opened ? "pointer-events-none invisible absolute translate-y-10 scale-90 opacity-0" : "relative"
          }`}
          aria-hidden={opened}
        >
              {/* 1. Who it is for (the handwritten title stays as it was) */}
              <div className={`transition-opacity duration-300 ${opening ? "opacity-0" : "opacity-100"}`}>
                <p className="font-script text-[clamp(1.75rem,9vw,2.25rem)] leading-[1.3] text-balance text-rose-700 [overflow-wrap:anywhere]">
                  {data.to ? `For you, ${data.to}` : "You have a bouquet"}
                </p>
                {data.from && (
                  <p className="mt-2 flex items-center justify-center gap-2.5 font-[family-name:var(--font-ui)] text-xs font-medium uppercase tracking-[0.2em] text-rose-900/55">
                    <span className="h-px w-6 bg-rose-300/80" aria-hidden="true" />
                    from {data.from}
                    <span className="h-px w-6 bg-rose-300/80" aria-hidden="true" />
                  </p>
                )}
              </div>

              {/* 2. The envelope, on a soft glow with a ground shadow, so it feels like it is resting on the card */}
              <div className="relative mt-6 w-full max-w-[17.5rem]">
                <div aria-hidden="true" className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-full bg-rose-300/35 blur-2xl" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 -bottom-3 h-4 rounded-[50%] bg-rose-950/25 blur-md" />
                <button
                  onClick={open}
                  disabled={opening}
                  aria-label="Open the gift"
                  className="relative block w-full cursor-pointer transition-transform hover:scale-[1.02] disabled:cursor-default disabled:hover:scale-100"
                >
                  <AnimatedEnvelope
                    color={envColor}
                    variant={envDef.id}
                    pattern={envDef.id !== "plain"}
                    seed={1}
                    id="view-env"
                    step={step}
                  />
                </button>
              </div>

              {/* 3. One clear action, and a small hint that the envelope can be tapped too */}
              <div className={`mt-8 flex w-full flex-col items-center gap-2.5 transition-opacity duration-300 ${opening ? "pointer-events-none opacity-0" : "opacity-100"}`}>
                <Button3D size="lg" onClick={open} disabled={opening} className="w-full max-w-[15rem]">
                  <span className="inline-flex items-center justify-center gap-2.5">
                    <Gift size={22} aria-hidden="true" /> Open the gift
                  </span>
                </Button3D>
                <p className="text-xs text-rose-900/50">or tap the envelope</p>
              </div>
        </div>
        )}

        {/* Open view: the heavy bouquet + photos are built right after the tap (hidden), during the ~2s envelope animation,
            so they are painted BEFORE the reveal. Opening then only flips opacity and starts the CSS bloom. */}
        <div
          className={`flex w-full flex-col items-center ${
            opened
              ? `bloom-play${bloomDone ? " bloom-done" : ""} opacity-100 transition-opacity duration-500`
              : "absolute left-0 top-0 -z-10 opacity-[0.01]" /* not 0: opacity 0 is not painted, so the first paint would hitch on reveal. -z-10 (behind the closed card) instead of pointer-events-none: pointer-events is inherited, so removing it on reveal re-styled all ~16,000 bouquet nodes (~0.7 s on a mid phone) */
          }`}
          aria-hidden={!opened}
        >
              {/* Stage: a square that scales with the screen height, so on desktop the whole gift fits without scrolling.
                  The bouquet sits in the middle and the polaroid photos are clustered around it (see POLAROID_SLOTS).
                  The photos are mounted from the start (invisible), so nothing jumps when they appear. */}
              <div className="relative h-[calc(var(--sw)*1.45)] w-(--sw) shrink-0 [--sw:min(96vw,28rem,calc(74dvh/1.45))] md:h-(--stage) md:w-(--stage) md:[--stage:min(86dvh,74vw,52rem)]">
                <div
                  className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 md:top-[52%] ${
                    data.photos?.length > 0 ? "pointer-events-none z-20 w-[77%] md:w-[67%]" : "w-[86%] md:w-[82%]" /* with photos: the bouquet is in front of the polaroids (z-10); clicks pass through its empty corners to them */
                  }`}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-[14%] bottom-0 h-[7%] bg-[radial-gradient(closest-side,rgba(60,15,35,0.3),transparent)]" />
                  {giftMounted && (
                  <div className={lite ? "lite-pop" : undefined} /* lightest tier: the whole bouquet is one layer that fades in (see .lite-pop in globals.css) */>
                  <Bouquet
                    flowers={data.flowers}
                    fillers={shownFillers}
                    wrapper={data.wrapper}
                    wrapperStyle={data.wrapperStyle}
                    ribbon={data.ribbon}
                    ribbonStyle={data.ribbonStyle}
                    extra={data.extra}
                    hearts={data.hearts}
                    animate={!lite}
                    progressive
                    onBuilt={onBuilt}
                    play={false}
                    className={lite ? "block h-auto w-full" : "w-full"}
                  />
                  </div>
                  )}
                </div>
                {giftMounted && data.photos?.length > 0 && <PolaroidPhotos photos={data.photos} show={showLetter} tier={tier} hasExtra={hasExtra} />}
                {showLetter && (
                  <button
                    ref={miniRef}
                    type="button"
                    onClick={openLetter}
                    aria-label="Read the letter"
                    tabIndex={letterOpen ? -1 : 0}
                    // miniHidden = the letter is picked up from here: it stays hidden until the letter has shrunk back onto it
                    style={{ visibility: miniHidden ? "hidden" : undefined }}
                    className={`absolute ${
                      hasExtra ? "bottom-[22%] left-[7%] md:bottom-[11%] md:left-[9%]" : "bottom-[21%] left-[62%] md:bottom-[3%] md:left-[61%]"
                    } z-30 w-[20%] rotate-6 md:w-[19%] cursor-pointer drop-shadow-md transition-[scale,translate,rotate] duration-300 ease-out hover:-translate-y-1 hover:rotate-2 hover:scale-110 active:scale-95 ${
                      letterOpen ? "pointer-events-none" : ""
                    }`}
                  >
                    <AnimatedEnvelope color={envColor} variant={envDef.id} pattern={envDef.id !== "plain"} seed={1} id="view-env-mini" step={2} />
                  </button>
                )}
              </div>
        </div>
      </main>
      <SiteCredit background={bgDef.id} color={bgColor} />
      </div>
      {showLetter &&
        createPortal(
          <AnimatePresence custom={origin} onExitComplete={() => setMiniHidden(false)}>
            {letterOpen && <LetterViewer key="letter" data={data} tier={tier} origin={origin} audioRef={audioRef} onClose={closeLetter} />}
          </AnimatePresence>,
          document.body,
        )}
      {opened && audioRef.current && <MusicToggle on={!musicOff} onClick={toggleMusic} />}
    </>
  );
}

// Music on/off. A small frosted disc with four sound bars: they dance while the music plays, and rest low under a slash when it is off.
// Compositor-only animation (transform), no blur, so it stays light on slow phones. The bars are styled in globals.css (.eq-bar).
const EQ_BARS = [
  { x: 3.2, d: "0s", t: "0.9s" },
  { x: 8.4, d: "-0.45s", t: "1.1s" },
  { x: 13.6, d: "-0.2s", t: "0.8s" },
  { x: 18.8, d: "-0.7s", t: "1.2s" },
];
function MusicToggle({ on, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={on ? "Turn music off" : "Turn music on"}
      aria-pressed={on}
      title={on ? "Turn music off" : "Turn music on"}
      className={`music-toggle fixed bottom-[max(1.1rem,env(safe-area-inset-bottom))] right-4 z-20 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/85 shadow-[0_8px_20px_-8px_rgba(90,20,50,0.45),0_1px_2px_rgba(90,20,50,0.12)] ring-1 ring-rose-900/10 transition-[transform,background-color,color] duration-200 hover:bg-white active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
        on ? "text-rose-700" : "music-off text-rose-900/40"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-[1.35rem] w-[1.35rem]" aria-hidden="true">
        {EQ_BARS.map((b) => (
          <rect key={b.x} className="eq-bar" x={b.x} y="5" width="2.6" height="14" rx="1.3" fill="currentColor" style={{ "--d": b.d, "--t": b.t }} />
        ))}
        <g className="transition-opacity duration-200" style={{ opacity: on ? 0 : 1 }}>
          <line x1="4" y1="20.5" x2="20" y2="3.5" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" />
          <line x1="4" y1="20.5" x2="20" y2="3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </button>
  );
}

// Shown when the link opens nothing: the id is wrong or cut off, or the connection dropped. Same look as the loader, so it feels like the same place.
function GiftNotFound() {
  return (
    <main
      className="flex min-h-dvh items-center justify-center px-5 py-10"
      style={{ background: "radial-gradient(circle at top, #ffe4ec 0%, #fff7f5 55%)" }}
    >
      <div className="flex w-[min(22rem,100%)] flex-col items-center rounded-[2rem] bg-gradient-to-b from-[#fffbf8] via-[#fff3f5] to-[#ffe6ee] px-6 pb-7 pt-8 text-center shadow-[0_24px_56px_-18px_rgba(190,24,88,0.35),0_4px_14px_rgba(190,24,88,0.1)] ring-1 ring-white/80">
        {/* a single bud on a bent stem: the one thing on this screen that is not text */}
        <svg viewBox="0 0 120 130" className="h-28 w-auto" aria-hidden="true">
          <ellipse cx="62" cy="122" rx="30" ry="4.5" fill="#be185d" opacity="0.12" />
          <path d="M62 120 C 62 92, 60 74, 74 52" fill="none" stroke="#6f9a62" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M61 100 C 44 98, 34 88, 32 76 C 48 77, 58 86, 61 100 Z" fill="#8fb881" />
          <path d="M63 88 C 78 88, 88 80, 91 68 C 76 68, 66 76, 63 88 Z" fill="#7aa86c" />
          <g transform="rotate(24 75 46)">
            <path d="M75 62 C 62 58, 58 40, 66 26 C 70 32, 75 33, 75 33 C 75 33, 80 32, 84 26 C 92 40, 88 58, 75 62 Z" fill="#f48fb1" />
            <path d="M75 62 C 70 52, 70 40, 75 30 C 80 40, 80 52, 75 62 Z" fill="#f06292" />
          </g>
        </svg>
        <h1 className="mt-3 font-script text-[clamp(1.75rem,8vw,2.1rem)] leading-[1.25] text-rose-700">This gift can’t be opened</h1>
        <p className="mt-3 max-w-[18rem] text-[0.95rem] leading-relaxed text-rose-950/70">
          The link may be cut off or mistyped, or your connection dropped. Check the link with the person who sent it, or try again.
        </p>
        <div className="mt-6 flex w-full flex-col items-center gap-3.5">
          <Button3D onClick={() => location.reload()} className="w-full max-w-[15rem]">
            Try again
          </Button3D>
          <Button3D href="/create" variant="white" size="sm" className="w-full max-w-[15rem]">
            Make your own bouquet
          </Button3D>
        </div>
      </div>
    </main>
  );
}

// The letter is picked up from the mini envelope (grows from its spot) and put back down on it when closed (shrinks back to its size, spot
// and tilt, then the mini envelope shows again), the same way the polaroid photos work. Only transform animates. See originOf above.
// o = { x, y, scale, rotate, dur } from originOf(); o.plain (reduced motion) is a plain fade.
const LETTER_POP = {
  hidden: (o) =>
    o.plain
      ? { opacity: 0, transition: { duration: 0.25 } }
      : { opacity: 1, scale: o.scale, x: o.x, y: o.y, rotate: o.rotate, transition: { duration: o.dur, ease: [0.32, 0.72, 0, 1] } },
  shown: { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  // closing: same shrink, but the letter only fades in the last 20%. By then the mini envelope is already showing underneath
  // (closeLetter reveals it at 70%), so there is no empty frame and no hard swap between the paper and the envelope.
  leave: (o) =>
    o.plain
      ? { opacity: 0, transition: { duration: 0.25 } }
      : {
          opacity: 0,
          scale: o.scale,
          x: o.x,
          y: o.y,
          rotate: o.rotate,
          transition: { duration: o.dur, ease: [0.32, 0.72, 0, 1], opacity: { delay: o.dur * 0.8, duration: o.dur * 0.2, ease: "linear" } },
        },
};

function LetterViewer({ data, tier, origin, audioRef, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("photo-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      document.body.classList.remove("photo-open");
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Letter"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4" /* no backdrop blur here: the cards animate on top of it, and a blurred backdrop gets recomputed on every frame of the page flip */
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: origin?.plain ? 0.3 : origin?.dur ?? 0.35 } }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
    >
      <motion.div
        variants={LETTER_POP}
        custom={origin}
        initial="hidden"
        animate="shown"
        exit="leave" /* the open and close tweens live inside LETTER_POP (they differ) */
        className="relative w-[min(92vw,30rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close letter"
          className="absolute -right-2 -top-4 z-10 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white text-rose-900 shadow-lg transition-transform hover:scale-105"
        >
          <X size={20} aria-hidden="true" />
        </button>
        <LetterPages onFinish={onClose}>
          {data.to && <p className="font-[family-name:var(--font-letter)] text-[clamp(1.5rem,9cqw,2.25rem)] leading-[1.4] text-balance"><LetterWrite>Dear {data.to},</LetterWrite></p>}
          {data.letter?.trim() && (
            <p className="mt-3 whitespace-pre-wrap font-[family-name:var(--font-letter)] text-[clamp(1.25rem,7.6cqw,1.875rem)] leading-[1.55]"><LetterWrite>{data.letter}</LetterWrite></p>
          )}
          {data.voice && (
            <div className="mt-5" data-lw-block>
              <p className="mb-1 flex items-center gap-1.5 text-sm text-black/60">
                <Mic size={16} aria-hidden="true" /> A voice message for you
              </p>
              <audio
                controls
                preload="none"
                src={data.voice}
                className="w-full"
                onPlay={() => audioRef.current && (audioRef.current.volume = 0.15)}
                onPause={() => audioRef.current && (audioRef.current.volume = 0.6)}
                onEnded={() => audioRef.current && (audioRef.current.volume = 0.6)}
              />
            </div>
          )}
          {data.from && <p className="mt-5 text-right font-[family-name:var(--font-letter)] text-[clamp(1.5rem,9cqw,2.25rem)] leading-[1.4] text-balance"><LetterWrite>— {data.from}</LetterWrite></p>}
        </LetterPages>
      </motion.div>
    </motion.div>
  );
}

// Polaroid photos clustered around the bouquet (above, below and at the sides), outside the letter card.
// Each slot is a spot inside the square "stage" the bouquet sits in: x/y are the polaroid's center in % of the stage,
// r is its tilt in degrees and w its width in % of the stage. The slots change with the number of photos, so one photo
// is bigger, and two or three still look arranged. Nothing stacks into a column, so the page never has to scroll.
const POLAROID_SLOTS = {
  1: [{ x: 15, y: 79, r: -5, w: 31 }],
  2: [
    { x: 17, y: 25, r: -6, w: 26 },
    { x: 83, y: 76, r: 5, w: 26 },
  ],
  3: [
    { x: 16, y: 22, r: -6, w: 24 },
    { x: 85, y: 42, r: 5, w: 24 },
    { x: 16, y: 83, r: 3, w: 24 },
  ],
  4: [
    { x: 15, y: 20, r: -6, w: 23 },
    { x: 85, y: 25, r: 5, w: 23 },
    { x: 12, y: 84, r: 4, w: 23 },
    { x: 85, y: 81, r: -5, w: 23 },
  ],
};

// The same slots when the bouquet has an extra: it stands bottom right and the mini envelope sits bottom left (desktop) or bottom
// middle (phone), so the photos stay in the top band and the sides, and (phone) the two bottom corners.
const EXTRA_SLOTS = {
  1: [{ x: 15, y: 30, r: -5, w: 30 }],
  2: [
    { x: 16, y: 26, r: -6, w: 26 },
    { x: 85, y: 30, r: 5, w: 26 },
  ],
  3: [
    { x: 16, y: 24, r: -6, w: 24 },
    { x: 85, y: 26, r: 5, w: 24 },
    { x: 10, y: 51, r: 3, w: 22 },
  ],
  4: [
    { x: 15, y: 20, r: -6, w: 22 },
    { x: 85, y: 19, r: 5, w: 22 },
    { x: 10, y: 51, r: 3, w: 22 },
    { x: 90, y: 47, r: -5, w: 19 },
  ],
};
const EXTRA_PHONE_SLOTS = {
  1: [{ x: 25, y: 13, r: -5, w: 34 }],
  2: [
    { x: 25, y: 13, r: -5, w: 29 },
    { x: 76, y: 15, r: 5, w: 29 },
  ],
  3: [
    { x: 24, y: 12, r: -6, w: 27 },
    { x: 77, y: 17, r: 5, w: 27 },
    { x: 15, y: 94, r: 3, w: 22 },
  ],
  4: [
    { x: 24, y: 12, r: -6, w: 25 },
    { x: 77, y: 17, r: 5, w: 25 },
    { x: 15, y: 94, r: 4, w: 22 },
    { x: 86, y: 94, r: -5, w: 22 },
  ],
};

// Phone layout: the stage is taller than wide (1.45), the bouquet fills the middle, the photos use the bands above and below.
// y is in % of the stage HEIGHT here; the bottom right belongs to the mini envelope (it sits at x 62-82%, y 69-79%).
// 2 photos sit on a diagonal (top right + bottom left) instead of stacking in one column, and the 3 and 4 layouts grow
// from the same corners. The staggered y values (top row 12 / 18, bottom row 88 / 90) keep it from looking like a rigid grid.
const PHONE_ASPECT = 1.45;
const PHONE_SLOTS = {
  // one photo: bigger, bottom left; the mini envelope balances it on the bottom right
  1: [{ x: 25, y: 86, r: -5, w: 34 }],
  // two photos: diagonal, with the envelope closing the bottom row
  2: [
    { x: 75, y: 14, r: 5, w: 29 },
    { x: 25, y: 87, r: -4, w: 29 },
  ],
  3: [
    { x: 24, y: 12, r: -6, w: 27 },
    { x: 77, y: 18, r: 5, w: 27 },
    { x: 24, y: 88, r: 3, w: 27 },
  ],
  4: [
    { x: 23, y: 12, r: -6, w: 25 },
    { x: 77, y: 17, r: 5, w: 25 },
    { x: 23, y: 88, r: 4, w: 25 },
    { x: 81, y: 90, r: -5, w: 23 },
  ],
};

// The white frame around a photo: 6% padding on the sides and top, 20% at the bottom (all % of the frame's width).
// So the photo is 88% of the frame's width, and the frame's height is width * (0.88 / ratio + 0.26).
const PHOTO_SHARE = 0.88;
const FRAME_EXTRA = 0.26;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function PolaroidPhotos({ photos, show, tier, hasExtra }) {
  const list = photos.slice(0, 4);
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const slots = (hasExtra ? (phone ? EXTRA_PHONE_SLOTS : EXTRA_SLOTS) : phone ? PHONE_SLOTS : POLAROID_SLOTS)[list.length];
  const aspect = phone ? PHONE_ASPECT : 1;
  const [ratios, setRatios] = useState({}); // photo url -> width / height of the real photo
  const [openIndex, setOpenIndex] = useState(null); // which photo is enlarged
  const [pickedIndex, setPickedIndex] = useState(null); // which small polaroid is hidden: from the tap until the big one has shrunk back onto it
  const [origin, setOrigin] = useState(null); // where that small polaroid sits (see photoOrigin)
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const revealTimer = useRef(null);
  const reducedMotion = useReducedMotion();
  // On close the small polaroid is shown again at 70% of the shrink, while the big photo is still on top of it (it fades away over it).
  // Reduced motion (plain fade) just waits for the big one to be gone (onExitComplete below).
  const closeViewer = useCallback(() => {
    setOpenIndex(null);
    clearTimeout(revealTimer.current);
    if (!reducedMotion) revealTimer.current = setTimeout(() => setPickedIndex(null), (tier === "low" ? 0.24 : 0.32) * 700);
  }, [tier, reducedMotion]);
  const openSrc = openIndex === null ? null : list[openIndex];

  return (
    <>
      {list.map((src, i) => (
        <Polaroid
          key={src}
          src={src}
          index={i}
          slot={slots[i]}
          aspect={aspect}
          tier={tier}
          show={show}
          ratio={ratios[src]}
          onRatio={(r) => setRatios((prev) => (prev[src] === r ? prev : { ...prev, [src]: r }))}
          hidden={pickedIndex === i}
          onOpen={(el) => {
            clearTimeout(revealTimer.current);
            setOrigin(el ? photoOrigin(el, ratios[src] || 1, slots[i].r) : null);
            setPickedIndex(i);
            setOpenIndex(i);
          }}
        />
      ))}
      {/* Rendered in <body> so the blur covers the whole screen (no parent transform can trap a fixed layer). */}
      {mounted &&
        createPortal(
          <AnimatePresence onExitComplete={() => setPickedIndex(null)}>
            {openSrc && (
              <PhotoViewer key={openSrc} src={openSrc} index={openIndex} ratio={ratios[openSrc] || 1} tier={tier} origin={origin} onClose={closeViewer} />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

// One polaroid. It stays invisible until the image has loaded and the letter is showing, then settles into its tilt,
// one after the other. Only opacity and transform animate (light for phones); reduced motion keeps just the fade.
// The frame takes the shape of the real photo (long, wide or square), so nothing is cut off. Every shape gets about
// the same area, so a long photo is not huge and a wide one is not tiny. Tapping it opens the big view (PhotoViewer).
// The outer div only positions it (centered on the slot); the figure inside is what animates.
function Polaroid({ src, index, slot, aspect, tier, show, ratio, onRatio, onOpen, hidden }) {
  const lite = tier === "low"; // lightest tier: the photo only fades in (no scale / lift), a smaller shadow, no hover grow
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);
  const r = ratio || 1;

  const handleLoad = useCallback(
    (img) => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      onRatio(img.naturalWidth / img.naturalHeight);
      // decode now (while the polaroid is still invisible), so the first visible frame does not have to
      if (img.decode) img.decode().then(() => setLoaded(true), () => setLoaded(true));
      else setLoaded(true);
    },
    [onRatio],
  );
  // a photo that was already cached can finish loading before React attaches onLoad
  useEffect(() => {
    if (imgRef.current?.complete) handleLoad(imgRef.current);
  }, [handleLoad]);

  // size: same area for every shape, then keep the whole frame inside the stage
  const w = slot.w * clamp(Math.sqrt(r), 0.82, 1.18);
  const h = w * (PHOTO_SHARE / r + FRAME_EXTRA);
  const x = clamp(slot.x, w / 2 + 1, 99 - w / 2);
  const hp = h / aspect; // the frame's height in % of the stage height
  const y = clamp(slot.y, hp / 2 + 1, 99 - hp / 2);
  const ready = loaded && show;

  return (
    <div
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
      // hidden = this photo is picked up (the big view shows it); it comes back the moment the big one is put down on it
      style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, pointerEvents: ready ? "auto" : "none", visibility: hidden ? "hidden" : undefined }}
    >
      <motion.figure
        role="button"
        tabIndex={ready ? 0 : -1}
        aria-label={`Open photo ${index + 1}`}
        onClick={(e) => onOpen(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(e.currentTarget);
          }
        }}
        initial={lite ? { opacity: 0.01, rotate: slot.r } : { opacity: 0.01, scale: 0.8, y: 18, rotate: slot.r * 2 }}
        animate={
          ready
            ? lite ? { opacity: 1, rotate: slot.r } : { opacity: 1, scale: 1, y: 0, rotate: slot.r }
            : lite ? { opacity: 0.01, rotate: slot.r } : { opacity: 0.01, scale: 0.8, y: 18, rotate: slot.r * 2 }
        }
        whileHover={lite ? undefined : { scale: 1.05, rotate: 0, transition: { duration: 0.2, delay: 0 } }}
        whileTap={lite ? undefined : { scale: 0.97, transition: { duration: 0.1, delay: 0 } }}
        transition={lite ? { duration: 0.4, delay: 0.2 + index * 0.12, ease: "easeOut" } : { duration: 0.6, delay: 0.9 + index * 0.25, ease: "easeOut" }}
        style={lite ? undefined : { willChange: "transform, opacity" }}
        className={`relative cursor-zoom-in bg-white p-[6%] pb-[20%] ${
          lite ? "shadow-[0_3px_8px_rgba(90,40,60,0.25)]" : "shadow-[0_8px_18px_rgba(90,40,60,0.22),0_1px_3px_rgba(90,40,60,0.2)]"
        } outline-offset-2 focus-visible:outline-2 focus-visible:outline-rose-400`}
      >
        <img
          ref={imgRef}
          src={src}
          alt={`Photo ${index + 1}`}
          decoding="async"
          onLoad={(e) => handleLoad(e.currentTarget)}
          style={{ aspectRatio: r }}
          className="block w-full object-cover"
        />
      </motion.figure>
    </div>
  );
}

// Where the tapped polaroid sits, as a transform that moves the big photo (centered on the screen) onto it:
// x / y = how far its center is from the screen center, scale = polaroid width / big width, rotate = the polaroid's tilt.
// The big width here is the same formula PhotoViewer uses for `width` below. Keep the two in step.
function photoOrigin(el, ratio, rotate) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const k = PHOTO_SHARE / ratio + FRAME_EXTRA;
  const bigW = Math.min(0.88 * vw, 34 * rem, (0.82 * vh) / k);
  const rect = el.getBoundingClientRect();
  if (!bigW || !rect.width) return null;
  return { x: rect.left + rect.width / 2 - vw / 2, y: rect.top + rect.height / 2 - vh / 2, scale: el.offsetWidth / bigW, rotate };
}

// The big view: the page behind goes soft and blurred while the polaroid floats in the middle, in focus.
// It is picked up from the tapped polaroid (grows from its spot) and put back down on it when closed (shrinks back to its spot, then the
// small one shows again), the same way the polaroids pop in. Only transform animates. Moving the pointer (or a finger) over it tilts it
// in 3D with a little shine. Tap outside, press Esc or the X to close.
function PhotoViewer({ src, index, ratio, tier, origin, onClose }) {
  const prefersReduced = useReducedMotion();
  const from = origin && !prefersReduced ? origin : null; // no origin or reduced motion: a plain fade
  const closeTween = { duration: tier === "low" ? 0.24 : 0.32, ease: [0.32, 0.72, 0, 1] };
  // The 3D tilt + shine and the blurred backdrop are only for the strongest tier (they are heavy on a slow phone).
  const reduce = useReducedMotion() || tier !== "high";
  const mx = useMotionValue(0); // pointer position inside the photo, -0.5 .. 0.5
  const my = useMotionValue(0);
  const spring = { stiffness: 180, damping: 18, mass: 0.6 };
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), spring);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), spring);
  const glare = useMotionTemplate`radial-gradient(circle at ${useTransform(mx, [-0.5, 0.5], ["15%", "85%"])} ${useTransform(my, [-0.5, 0.5], ["10%", "90%"])}, rgba(255,255,255,0.38), rgba(255,255,255,0) 55%)`;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("photo-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      document.body.classList.remove("photo-open");
    };
  }, [onClose]);

  function move(e) {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5));
    my.set(clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5));
  }
  function rest() {
    mx.set(0);
    my.set(0);
  }

  // as wide as the screen allows, but never taller than the screen (the frame is width * k tall)
  const k = PHOTO_SHARE / ratio + FRAME_EXTRA;
  const width = `min(88vw, 34rem, calc(82dvh / ${k.toFixed(4)}))`;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1}`}
      className={`fixed inset-0 z-[70] flex cursor-zoom-out items-center justify-center p-4 ${tier === "high" ? "bg-black/40 backdrop-blur-md" : "bg-black/70"}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: from ? closeTween.duration : 0.25 } }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo"
        className="absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white/90 text-rose-900 shadow-md transition-transform hover:scale-105"
      >
        <X size={20} aria-hidden="true" />
      </button>
      <motion.div
        style={{ width }}
        initial={from ? { opacity: 1, x: from.x, y: from.y, scale: from.scale, rotate: from.rotate } : { opacity: 0, rotate: -2 }}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: -2 }}
        exit={
          from
            ? // same shrink back onto the polaroid, but the big photo only fades in the last 20%: the small one is already showing under it
              // (PolaroidPhotos reveals it at 70%), so there is no empty frame at the end
              {
                opacity: 0,
                x: from.x,
                y: from.y,
                scale: from.scale,
                rotate: from.rotate,
                transition: { ...closeTween, opacity: { delay: closeTween.duration * 0.8, duration: closeTween.duration * 0.2, ease: "linear" } },
              }
            : { opacity: 0, transition: { duration: 0.2 } }
        }
        transition={tier === "low" || !from ? { duration: 0.22, ease: "easeOut" } : { type: "spring", stiffness: 240, damping: 22 }}
        className="cursor-default"
        onClick={(e) => e.stopPropagation()}
        onPointerMove={move}
        onPointerLeave={rest}
        onPointerUp={(e) => e.pointerType === "touch" && rest()}
      >
        <motion.figure
          style={reduce ? undefined : { rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}
          className="relative overflow-hidden bg-white p-[6%] pb-[20%] shadow-[0_30px_70px_-10px_rgba(0,0,0,0.6),0_4px_14px_rgba(0,0,0,0.3)]"
        >
          <img src={src} alt={`Photo ${index + 1}`} style={{ aspectRatio: ratio }} className="block w-full object-cover" draggable={false} />
          {!reduce && <motion.div aria-hidden="true" style={{ background: glare }} className="pointer-events-none absolute inset-0" />}
        </motion.figure>
      </motion.div>
    </motion.div>
  );
}

export default function BouquetView({ data }) {
  // The gift is only built once the loader says so (data is here + the loader has shown long enough), never at the same time as the loader.
  const [revealed, setRevealed] = useState(false);
  const reveal = useCallback(() => setRevealed(true), []);
  return (
    <MotionConfig reducedMotion="user">
      {revealed && data !== undefined && <ViewInner data={data} />}
      <GiftLoader
        ready={data !== undefined}
        onMount={reveal}
        preload={data?.envelope === "rose" ? ["/envelopes/rose-pattern.webp"] : data?.envelope === "lavender" || !data?.envelope ? ["/envelopes/lavender-pattern.webp"] : []}
      />
    </MotionConfig>
  );
}
