"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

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
export default function LetterPages({ children }) {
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
      setDx(0);
      setLeaving(front);
      setFront(t);
      later(() => setLeaving(null), SWITCH_MS); // now it slides in behind the pile
      later(() => (busy.current = false), SWITCH_MS + 120);
    },
    [front, pages, later],
  );

  // Card `t` comes in from the left and lands on top of the pile.
  const flyIn = useCallback(
    (t) => {
      if (busy.current || pages < 2) return;
      busy.current = true;
      setDx(0);
      setEntering(t); // first it is placed off to the left, invisible
      later(() => {
        setFront(t);
        setEntering(null);
      }, 40);
      later(() => (busy.current = false), 40 + 240);
    },
    [pages, later],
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
    setDx(Math.max(-260, Math.min(120, mx)));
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
    next();
  }

  const stackStyle = { touchAction: "pan-y", userSelect: dragging ? "none" : undefined, cursor: pages > 1 ? (dragging ? "grabbing" : "pointer") : undefined };

  return (
    <>
      <div className="letter-stack w-full [container-type:inline-size]" data-single={pages === 1}>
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
            return (
              <div
                key={i}
                className="letter-paper px-7 py-8 text-left motion-reduce:!transition-none"
                data-top={isTop}
                aria-hidden={!isTop}
                inert={!isTop}
                style={{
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
                }}
              >
                <div className="-mx-2 -my-2 overflow-hidden px-2 py-2">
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
    </>
  );
}
