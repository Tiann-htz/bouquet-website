"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import Bouquet from "@/components/Bouquet";
import AnimatedEnvelope from "@/components/AnimatedEnvelope";
import { Background, BACKGROUNDS } from "@/components/Backgrounds";
import LetterPages from "@/components/LetterPages";
import { Gift, Mic } from "lucide-react";
import Button3D from "@/components/Button3D";
import { MUSIC, ENVELOPES } from "@/lib/data";

// Shows one bouquet. `data` is undefined while it loads, null when it was not found, or the bouquet.
function ViewInner({ data }) {
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [step, setStep] = useState(0); // envelope: 0 = closed, 1 = flap open, 2 = letter slid out (CSS animates between steps)
  const timers = useRef([]);
  const audioRef = useRef(null);
  const letterRef = useRef(null);
  const [musicOff, setMusicOff] = useState(false); // the visitor paused the music with the button

  useEffect(
    () => () => {
      audioRef.current?.pause();
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  // On phones the letter appears below the bouquet: bring it into view when it shows up.
  useEffect(() => {
    if (!showLetter || !letterRef.current) return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = letterRef.current;
    // A letter taller than the screen can't be centered without cutting off its top,
    // so start at its top instead (the visitor scrolls down to the buttons).
    const tall = el.getBoundingClientRect().height > window.innerHeight * 0.9;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: tall ? "start" : "center" });
  }, [showLetter]);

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

    // music starts only after the first tap (browser autoplay rule)
    const track = MUSIC.find((m) => m.id === data.music);
    if (track?.src) {
      const a = new Audio(track.src);
      a.loop = true;
      a.volume = 0.6;
      a.play().catch(() => {});
      audioRef.current = a;
    }

    const finish = () => {
      setOpened(true);
      setTimeout(() => setShowLetter(true), 0.4 * 1000 + (data.flowers?.length || 0) * 180 + 800);
    };

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finish();
      return;
    }

    // 1) the flap opens, 2) the letter card slides up, 3) the bouquet blooms.
    // Each step only flips a value: the envelope layers animate with CSS transforms (see AnimatedEnvelope).
    setStep(1);
    timers.current.push(setTimeout(() => setStep(2), 800));
    timers.current.push(setTimeout(finish, 800 + 800 + 350));
  }

  if (data === undefined) return null;
  if (!data) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-lg">Bouquet not found. The link is wrong or incomplete.</p>
        <Link href="/create" className="btn btn-primary">Create a Bouquet</Link>
      </main>
    );
  }


  const bgDef = BACKGROUNDS.find((b) => b.id === data.background) || BACKGROUNDS[0];
  const bgColor = data.bgColor || bgDef.colors[0];
  const envDef = ENVELOPES.find((e) => e.id === data.envelope) || ENVELOPES[0];
  const envColor = envDef.id === "plain" ? data.envColor || envDef.color : envDef.color;

  // the envelope is drawn in a fixed box; the flap and letter move outside it (overflow is visible)

  return (
    <>
      <div className="fixed inset-0 z-0">
        <Background id={bgDef.id} color={bgColor} uid="view-bg" layout="auto" animate />
      </div>
      <main
        className={`relative z-10 mx-auto flex min-h-screen flex-col items-center justify-center gap-6 overflow-x-clip px-5 py-10 text-center md:h-dvh md:min-h-0 md:overflow-hidden md:py-4 ${
          opened ? "max-w-7xl" : "max-w-xl"
        }`}
      >
        {/* Closed card: fades out with plain CSS once the gift is opened (it stays mounted, nothing is rebuilt). */}
        <div
          className={`flex w-[min(21.5rem,100%)] flex-col items-center rounded-[2rem] bg-gradient-to-b from-[#fffbf8] via-[#fff3f5] to-[#ffe6ee] px-6 pb-7 pt-8 shadow-[0_28px_64px_-14px_rgba(15,5,35,0.6),0_6px_16px_rgba(15,5,35,0.18)] ring-1 ring-white/70 transition-[opacity,transform] duration-500 ${
            opened ? "pointer-events-none absolute translate-y-10 scale-90 opacity-0" : "relative"
          }`}
          aria-hidden={opened}
        >
              {/* 1. Who it is for (the handwritten title stays as it was) */}
              <div className={`transition-opacity duration-300 ${opening ? "opacity-0" : "opacity-100"}`}>
                <p className="font-script text-4xl text-rose-700">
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

        {/* Open view: mounted from the start (hidden), so the heavy bouquet is built and painted BEFORE the tap.
            Opening only flips opacity and starts the CSS bloom: no big mount in the middle of the animation. */}
        <div
          className={`flex w-full flex-col items-center gap-8 md:flex-row md:justify-center md:gap-8 lg:gap-12 ${
            opened
              ? "bloom-play opacity-100 transition-opacity duration-500"
              : "pointer-events-none absolute left-0 top-0 opacity-[0.01]" /* not 0: opacity 0 is not painted, so the first paint would hitch on reveal */
          }`}
          aria-hidden={!opened}
        >
              {/* Stage: a square that scales with the screen height, so on desktop the whole gift fits without scrolling.
                  The bouquet sits in the middle and the polaroid photos are clustered around it (see POLAROID_SLOTS).
                  The photos are mounted from the start (invisible), so nothing jumps when they appear. */}
              <div className="relative h-(--stage) w-(--stage) shrink-0 [--stage:min(92vw,26rem)] md:[--stage:min(86dvh,44vw,44rem)]">
                <div
                  className={`absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 ${
                    data.photos?.length > 0 ? "w-[64%]" : "w-[82%]"
                  }`}
                >
                  <Bouquet
                    flowers={data.flowers}
                    fillers={data.fillers ?? true}
                    wrapper={data.wrapper}
                    wrapperStyle={data.wrapperStyle}
                    ribbon={data.ribbon}
                    ribbonStyle={data.ribbonStyle}
                    extra={data.extra}
                    hearts={data.hearts}
                    animate
                    play={false}
                    className="w-full drop-shadow-xl"
                  />
                </div>
                {data.photos?.length > 0 && <PolaroidPhotos photos={data.photos} show={showLetter} />}
              </div>
              <div ref={letterRef} className={`${showLetter ? "flex" : "hidden md:flex"} relative z-20 w-full scroll-mt-4 flex-col items-center md:w-[min(29rem,38vw)]`}>
                {showLetter && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8 }}
                      className="w-full"
                    >
                      <LetterPages>
                      {data.to && <p className="font-[family-name:var(--font-letter)] text-4xl">Dear {data.to},</p>}
                      {data.letter?.trim() && (
                        <p className="mt-3 whitespace-pre-wrap font-[family-name:var(--font-letter)] text-3xl leading-normal">{data.letter}</p>
                      )}
                      {data.voice && (
                        <div className="mt-5">
                          <p className="mb-1 flex items-center gap-1.5 text-sm text-black/60">
                            <Mic size={16} aria-hidden="true" /> A voice message for you
                          </p>
                          {/* the background music gets quieter while the voice message plays */}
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
                      {data.from && <p className="mt-5 text-right font-[family-name:var(--font-letter)] text-4xl">— {data.from}</p>}
                      </LetterPages>
                    </motion.div>
                  </>
                )}
              </div>
        </div>
      </main>
      {opened && audioRef.current && (
        <button
          onClick={toggleMusic}
          aria-label={musicOff ? "Play music" : "Pause music"}
          aria-pressed={musicOff}
          className="btn btn-ghost fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-20 !px-4 !py-2 bg-white/80 backdrop-blur"
        >
          {musicOff ? "🔇 Music off" : "🎵 Music on"}
        </button>
      )}
    </>
  );
}

// Polaroid photos clustered around the bouquet (above, below and at the sides), outside the letter card.
// Each slot is a spot inside the square "stage" the bouquet sits in: x/y are the polaroid's center in % of the stage,
// r is its tilt in degrees and w its width in % of the stage. The slots change with the number of photos, so one photo
// is bigger, and two or three still look arranged. Nothing stacks into a column, so the page never has to scroll.
const POLAROID_SLOTS = {
  1: [{ x: 15, y: 79, r: -5, w: 34 }],
  2: [
    { x: 17, y: 25, r: -6, w: 29 },
    { x: 83, y: 76, r: 5, w: 29 },
  ],
  3: [
    { x: 16, y: 22, r: -6, w: 27 },
    { x: 85, y: 42, r: 5, w: 27 },
    { x: 16, y: 83, r: 3, w: 27 },
  ],
  4: [
    { x: 15, y: 20, r: -6, w: 26 },
    { x: 85, y: 17, r: 5, w: 26 },
    { x: 12, y: 84, r: 4, w: 26 },
    { x: 85, y: 81, r: -5, w: 26 },
  ],
};

function PolaroidPhotos({ photos, show }) {
  const list = photos.slice(0, 4);
  const slots = POLAROID_SLOTS[list.length];
  return (
    <>
      {list.map((src, i) => (
        <Polaroid key={src} src={src} index={i} slot={slots[i]} show={show} />
      ))}
    </>
  );
}

// One polaroid. It stays invisible until the image has loaded and the letter is showing, then settles into its tilt,
// one after the other. Only opacity and transform animate (light for phones); reduced motion keeps just the fade.
// The outer div only positions it (centered on the slot); the figure inside is what animates.
function Polaroid({ src, index, slot, show }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${slot.x}%`, top: `${slot.y}%`, width: `${slot.w}%` }}
    >
      <motion.figure
        initial={{ opacity: 0, scale: 0.8, y: 18, rotate: slot.r * 2 }}
        animate={
          loaded && show
            ? { opacity: 1, scale: 1, y: 0, rotate: slot.r }
            : { opacity: 0, scale: 0.8, y: 18, rotate: slot.r * 2 }
        }
        whileHover={{ scale: 1.05, rotate: 0, transition: { duration: 0.2, delay: 0 } }}
        transition={{ duration: 0.6, delay: 0.3 + index * 0.25, ease: "easeOut" }}
        className="relative bg-white p-[6%] pb-[20%] shadow-[0_8px_18px_rgba(90,40,60,0.22),0_1px_3px_rgba(90,40,60,0.2)]"
      >
        <img
          src={src}
          alt={`Photo ${index + 1}`}
          decoding="async"
          onLoad={() => setLoaded(true)}
          className="aspect-square w-full object-cover"
        />
      </motion.figure>
    </div>
  );
}

export default function BouquetView({ data }) {
  return (
    <MotionConfig reducedMotion="user">
      <ViewInner data={data} />
    </MotionConfig>
  );
}
