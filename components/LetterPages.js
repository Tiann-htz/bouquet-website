"use client";
import { Children, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// On a phone the letter does not flip: the page just fades in and its words are "written" one after the other
// (see .lw in globals.css). The desktop keeps the flip. <LetterWrite> splits text into words ONLY in phone mode.
const PhoneContext = createContext(false);
export function LetterWrite({ children }) {
  const phone = useContext(PhoneContext);
  const text = Children.toArray(children).join("");
  if (!phone) return text;
  return text.split(/(\s+)/).map((t, i) => (t === "" || /^\s+$/.test(t) ? t : <span key={i} className="lw">{t}</span>));
}
const WRITE_TOTAL_MS = 5600; // the whole page is written in about this long (a short page writes slower, a long one faster)
const WRITE_CHAR_MS_MAX = 70; // pen speed: ms per letter at most, so a very short page is not written painfully slowly
const BLOCK_CHARS = 8; // a non-text block (the voice player) takes the time of about this many letters
// Little hand for the "how to turn the page" hint. Plain SVG shapes only (no filters/gradients) so it stays cheap to animate.
// Palette matches the bouquet: cream skin, warm brown ink outline, lavender cuff with a rose ribbon line. The fingertip is at (18, 4).
function HintHand({ className }) {
  // Pointing hand: index finger up, three curled fingers stepping down on the right, thumb on the left, tilted a little so it reads as
  // "tap here". The tilt rotates around the fingertip (18, 4), so the tip stays exactly where the animation expects it.
  const shapes = (
    <>
      <rect x="32" y="22" width="5.5" height="10" rx="2.75" />
      <rect x="27" y="20.5" width="6.5" height="12" rx="3.25" />
      <rect x="22" y="19.5" width="6.5" height="13" rx="3.25" />
      <rect x="9" y="23" width="27" height="20" rx="8" />
      <rect x="14" y="4" width="8" height="28" rx="4" />
      <ellipse cx="10.5" cy="32" rx="4.5" ry="8" transform="rotate(-22 10.5 32)" />
    </>
  );
  return (
    <svg className={className} width="44" height="54" viewBox="0 0 44 54" aria-hidden="true">
      <g transform="rotate(-10 18 4)">
        <g fill="#6b4a3a" stroke="#6b4a3a" strokeWidth="3.2" strokeLinejoin="round">{shapes}</g>
        <g fill="#fffaf3">{shapes}</g>
        <path d="M28.2 24v8M33.3 25v7M22 28.5v4" fill="none" stroke="#6b4a3a" strokeWidth="1.2" strokeLinecap="round" />
        <rect x="11" y="41" width="22" height="9" rx="3" fill="#cdbfe8" stroke="#6b4a3a" strokeWidth="1.6" />
        <path d="M13.5 45.5h17" stroke="#d96a8f" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const HINT_MS = 6400; // the "tap / swipe" hand plays three times (see .letter-hint in globals.css) and then goes away
let hintShown = false; // the hand is shown once per visit, even if the letter is closed and opened again

const GAP = 32; // px between pages inside a card (they sit side by side and are clipped, so only "one page = width + gap" matters)
const FLY_MS = 420; // the top card swings off to the left
const SWITCH_MS = 300; // ...and while it is still gliding out it is sent behind the pile (it is already clear of the cards by then)
const SETTLE_MS = 560; // the cards behind move up / the card that flew off slides in behind the pile
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"; // fast start, long soft landing
const OUT = "translateX(-108%) rotate(-14deg)"; // where a card is while it is flying off (or about to fly in)
const TILTS = [-0.5, 2, -2.4]; // resting tilt (deg) of the top card, the one behind it, and the one behind that
const ORIGIN = "20% 95%";

// every card keeps a slightly different tilt, so the pile looks hand-placed and not machine-made
function tiltOf(i, pos) {
  const p = Math.min(pos, 2);
  const jitter = p === 0 ? 0 : (((i * 53) % 7) - 3) * 0.12;
  return TILTS[p] + jitter;
}

// A long letter becomes a small pile of cards. The text flows into CSS columns as wide as a card and as tall as the
// space available; each column is one page, and every page is its own card. A short letter is just one card (no
// scrollbar, and the card is exactly as tall as the text).
// Turning the page: the top card swipes off to the left, then slides in behind the pile. Tapping the card, swiping or
// dragging it, the arrows, the dots and the left/right keys all do it. Swiping right, or the back arrow, brings the
// last card back to the top.
export default function LetterPages({ children, onFinish }) {
  const flowRef = useRef(null); // the text flow of the first card, used to count the pages
  const busy = useRef(false);
  const timers = useRef([]);
  const drag = useRef(null);
  const moved = useRef(false); // the last press turned into a drag, so it must not also count as a tap
  const [pages, setPages] = useState(1);
  const [front, setFront] = useState(0); // page number of the card on top
  const [leaving, setLeaving] = useState(null); // card that is flying off to the left right now
  const [entering, setEntering] = useState(null); // card that is about to fly in from the left
  const [dx, setDx] = useState(0); // how far the top card is being dragged
  const [dragging, setDragging] = useState(false);
  const cardRefs = useRef([]);
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 767px)").matches);
  const startedRef = useRef(false); // the first page has been written (phone only): later pages do not need to wait for the pop-up

  // The "how to turn the page" hand (a tap on a phone, a swipe on the desktop). It is shown ONCE: the flag is module-level, so it
  // does not come back when the letter is closed and opened again, and any touch / click / page turn ends it for good.
  const [hint, setHint] = useState(false);
  const hintTimer = useRef(null);
  const prevFront = useRef(0);
  const armHint = useCallback((ms) => {
    if (hintShown || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => {
      if (hintShown) return;
      hintShown = true;
      setHint(true);
    }, ms);
  }, []);
  const dismissHint = useCallback(() => {
    hintShown = true;
    clearTimeout(hintTimer.current);
    setHint(false);
  }, []);
  useEffect(() => {
    if (prevFront.current !== front) {
      prevFront.current = front;
      dismissHint(); // the page was turned (tap, swipe, arrows, dots or keys): the visitor knows how it works
    }
  }, [front, dismissHint]);
  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(() => setHint(false), HINT_MS);
    return () => clearTimeout(id);
  }, [hint]);
  useEffect(() => () => clearTimeout(hintTimer.current), []);

  useEffect(() => {
    const mq = window.matchMedia?.("(max-width: 767px)");
    if (!mq) return;
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);

  // Phone: when a page becomes the top one, its words (and any [data-lw-block], like the voice player) are written ONE
  // AFTER THE OTHER: every item gets its own time slot that starts exactly when the previous one ends, so two items are
  // never being revealed at the same time. A longer word gets a longer slot (pen speed is the same for every letter).
  // The Web Animations API is used so the whole thing can be restarted cleanly (e.g. if the page count changes).
  useEffect(() => {
    const cards = cardRefs.current;
    const items = (card) => (card ? [...card.querySelectorAll(".lw, [data-lw-block]")] : []);
    const clearAll = (except) =>
      cards.forEach((card, i) => {
        if (i !== except) items(card).forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      });
    if (!phone) {
      clearAll(-1);
      startedRef.current = false;
      if (pages > 1) armHint(1600); // desktop: nothing is written, so the swipe hint comes soon after the letter pops up
      return;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return; // the text is simply shown (see css)
    const first = !startedRef.current;
    startedRef.current = true;
    const id = setTimeout(() => {
      const card = cards[front];
      const clip = card?.querySelector("[data-clip]");
      if (!clip) return;
      const all = items(card);
      all.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      const c = clip.getBoundingClientRect();
      // the text of every page is in every card (shifted sideways), so only the items whose centre is inside the clip area count
      const seen = all.filter((el) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        return cx >= c.left && cx <= c.right && cy >= c.top && cy <= c.bottom;
      });
      // a word takes as long as its letters; a comma or a full stop adds a small pause, like a pen that stops for a moment
      const weights = seen.map((el) => {
        if (el.hasAttribute("data-lw-block")) return BLOCK_CHARS;
        const w = el.textContent;
        return w.length + 1 + (/[.!?…]["')\]]?$/.test(w) ? 4 : /[,;:]["')\]]?$/.test(w) ? 2 : 0);
      });
      const total = weights.reduce((a, b) => a + b, 0) || 1;
      const perChar = Math.min(WRITE_CHAR_MS_MAX, WRITE_TOTAL_MS / total);
      let t = 0;
      seen.forEach((el, k) => {
        const dur = weights[k] * perChar;
        const keyframes = el.hasAttribute("data-lw-block")
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, clipPath: "inset(-0.3em 100% -0.3em -0.2em)" },
              { opacity: 1, offset: 0.12 }, // a soft start instead of a hard edge
              { opacity: 1, clipPath: "inset(-0.3em -0.3em -0.3em -0.2em)" },
            ];
        el.animate(keyframes, { delay: t, duration: dur, easing: "linear", fill: "both" });
        t += dur;
      });
      if (pages > 1) armHint(t + 900); // the hand shows up once the first page has been written
    }, first ? 500 : 60); // the first page waits for the letter to finish popping up
    const cleanup = setTimeout(() => clearAll(front), 450); // the page that faded out is reset, ready to be written again
    return () => {
      clearTimeout(id);
      clearTimeout(cleanup);
    };
  }, [front, pages, phone]);

  const later = useCallback((fn, ms) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const measure = useCallback(() => {
    const el = flowRef.current;
    if (!el || !el.clientWidth) return;
    const n = Math.max(1, Math.round((el.scrollWidth + GAP) / (el.clientWidth + GAP)));
    setPages(n);
    setFront((f) => Math.min(f, n - 1));
  }, []);

  // Count the pages now, when the window is resized (the card or its max height changes) and when the fonts have loaded.
  useEffect(() => {
    measure();
    const el = flowRef.current;
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (el && ro) ro.observe(el);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // The top card flies off to the left and card `t` becomes the top card.
  const flyOut = useCallback(
    (t) => {
      if (busy.current || pages < 2) return;
      busy.current = true;
      if (phone) {
        setFront(t); // phone: no flip, the page just fades in and gets written
        later(() => (busy.current = false), 350);
        return;
      }
      setDx(0);
      setLeaving(front);
      setFront(t);
      later(() => setLeaving(null), SWITCH_MS); // now it slides in behind the pile
      later(() => (busy.current = false), SWITCH_MS + 120);
    },
    [front, pages, later, phone],
  );

  // Card `t` comes in from the left and lands on top of the pile.
  const flyIn = useCallback(
    (t) => {
      if (busy.current || pages < 2) return;
      busy.current = true;
      if (phone) {
        setFront(t); // phone: no flip, the page just fades in and gets written
        later(() => (busy.current = false), 350);
        return;
      }
      setDx(0);
      setEntering(t); // first it is placed off to the left, invisible
      later(() => {
        setFront(t);
        setEntering(null);
      }, 40);
      later(() => (busy.current = false), 40 + 240);
    },
    [pages, later, phone],
  );

  const next = () => flyOut((front + 1) % pages);
  const prev = () => flyIn((front - 1 + pages) % pages);
  const jump = (t) => {
    if (t > front) flyOut(t);
    else if (t < front) flyIn(t);
  };

  // Left/right arrow keys turn the page (only when there is more than one, and not while typing or using the audio player).
  useEffect(() => {
    if (pages < 2) return;
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, audio, select")) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Swipe or drag the top card: it follows the finger, and lets go to the left (next) or the right (back).
  function onPointerDown(e) {
    dismissHint(); // the visitor touched the letter: they know how it works now
    moved.current = false;
    if (pages < 2 || busy.current) return;
    if (e.target instanceof HTMLElement && e.target.closest("audio, button, a, input")) return;
    drag.current = { x: e.clientX, y: e.clientY, active: false };
  }
  function onPointerMove(e) {
    const s = drag.current;
    if (!s) return;
    const mx = e.clientX - s.x;
    const my = e.clientY - s.y;
    if (!s.active) {
      if (Math.abs(mx) < 8 || Math.abs(mx) < Math.abs(my) * 1.2) return;
      s.active = true;
      moved.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (!phone) setDx(Math.max(-260, Math.min(120, mx))); // phone: the page does not follow the finger, a swipe just turns it
  }
  function endDrag(e, cancelled) {
    const s = drag.current;
    drag.current = null;
    if (!s || !s.active) return;
    setDragging(false);
    const mx = e.clientX - s.x;
    if (!cancelled && mx < -60) next();
    else if (!cancelled && mx > 60) prev();
    else setDx(0); // not far enough: the card slides back
  }
  // A tap (or click) on the card turns the page too, unless it was a drag, a press on the audio player, or text being selected.
  function onClick(e) {
    if (moved.current) {
      moved.current = false;
      return;
    }
    if (pages < 2) return;
    if (e.target instanceof HTMLElement && e.target.closest("audio, button, a, input")) return;
    if (window.getSelection?.()?.toString()) return;
    // the last page has been read: a tap closes the letter instead of starting over from the first page
    if (front === pages - 1 && onFinish) {
      if (!busy.current) onFinish();
      return;
    }
    next();
  }

  const stackStyle = { touchAction: "pan-y", userSelect: dragging ? "none" : undefined, cursor: pages > 1 ? (dragging ? "grabbing" : "pointer") : undefined };

  return (
    <PhoneContext.Provider value={phone}>
      <div className="letter-stack relative w-full [container-type:inline-size]" data-single={pages === 1} data-mode={phone ? "phone" : undefined}>
        <div
          className="grid"
          style={stackStyle}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endDrag(e, false)}
          onPointerCancel={(e) => endDrag(e, true)}
          onClick={onClick}
        >
          {Array.from({ length: pages }, (_, i) => {
            const pos = (i - front + pages) % pages;
            const isLeaving = leaving === i;
            const isEntering = entering === i;
            const isTop = pos === 0 && !isLeaving;
            const away = isLeaving || isEntering;
            const rest = `translateX(${isTop && dx ? dx : 0}px) rotate(${tiltOf(i, pos) + (isTop && dx ? dx * 0.03 : 0)}deg)`;
            // phone: no pile and no flip. Only the top page is shown, the others are invisible; a page change is a fade.
            const style = phone
              ? {
                  gridArea: "1 / 1",
                  zIndex: isTop ? 2 : 1,
                  opacity: isTop ? 1 : 0,
                  visibility: isTop ? "visible" : "hidden",
                  pointerEvents: isTop ? "auto" : "none",
                  transition: `opacity 300ms ease, visibility 0s linear ${isTop ? 0 : 300}ms`,
                }
              : {
                  gridArea: "1 / 1",
                  zIndex: away ? pages + 2 : pages - pos,
                  transformOrigin: ORIGIN,
                  transform: away ? OUT : rest,
                  opacity: isEntering ? 0 : 1,
                  pointerEvents: isTop ? "auto" : "none",
                  transition:
                    isEntering || (dragging && isTop)
                      ? "none"
                      : `transform ${isLeaving ? FLY_MS : SETTLE_MS}ms ${EASE}, opacity 300ms ease`,
                };
            return (
              <div
                key={i}
                ref={(el) => (cardRefs.current[i] = el)}
                className="letter-paper px-7 py-8 text-left motion-reduce:!transition-none"
                data-top={isTop}
                aria-hidden={!isTop}
                inert={!isTop}
                style={style}
              >
                <div data-clip className="-mx-2 -my-2 overflow-hidden px-2 py-2">
                  <div
                    ref={i === 0 ? flowRef : null}
                    className="max-h-[calc(78dvh-6.5rem)] pb-2 pt-1 [overflow-wrap:anywhere] [word-break:break-word] [&>div]:break-inside-avoid"
                    style={{
                      columnCount: 1,
                      columnGap: GAP,
                      columnFill: "auto",
                      transform: `translateX(calc(${-i} * (100% + ${GAP}px)))`,
                    }}
                  >
                    {children}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {hint && (
          // shown ONCE, right after the letter opens: a hand that taps (phone) or swipes (desktop) the paper, so the visitor sees how to turn the page
          <div className="letter-hint" data-kind={phone ? "tap" : "swipe"} aria-hidden="true">
            <span className="letter-hint-trail" />
            <span className="letter-hint-ripple" />
            <HintHand className="letter-hint-hand" />
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2 text-[#8a7a58]">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous page"
            className="cursor-pointer rounded-full p-1 transition-colors hover:bg-black/5"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <div className="flex items-center">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => jump(i)}
                aria-label={`Page ${i + 1} of ${pages}`}
                aria-current={i === front ? "page" : undefined}
                className="cursor-pointer p-1.5"
              >
                <span className={`block h-2 w-2 rounded-full transition-colors ${i === front ? "bg-[#8a7a58]" : "bg-[#cdbf9f]"}`} />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next page"
            className="cursor-pointer rounded-full p-1 transition-colors hover:bg-black/5"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}
    </PhoneContext.Provider>
  );
}
