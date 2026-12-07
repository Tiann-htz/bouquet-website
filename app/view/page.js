"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import Bouquet from "@/components/Bouquet";
import AnimatedEnvelope from "@/components/AnimatedEnvelope";
import { Background, BACKGROUNDS } from "@/components/Backgrounds";
import { decodeBouquet } from "@/lib/encode";
import { CARDS, MUSIC, ENVELOPES } from "@/lib/data";

function ViewInner() {
  const params = useSearchParams();
  const [data, setData] = useState(null);
  const [ready, setReady] = useState(false);
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [step, setStep] = useState(0); // envelope: 0 = closed, 1 = flap open, 2 = letter slid out (CSS animates between steps)
  const timers = useRef([]);
  const audioRef = useRef(null);
  const letterRef = useRef(null);
  const [musicOff, setMusicOff] = useState(false); // the visitor paused the music with the button

  useEffect(() => {
    const d = params.get("d");
    setData(d ? decodeBouquet(d) : null);
    setReady(true);
  }, [params]);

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

  function replay() {
    audioRef.current?.pause();
    audioRef.current = null;
    setOpened(false);
    setOpening(false);
    setShowLetter(false);
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStep(0);
    setMusicOff(false);
    window.scrollTo({ top: 0 });
  }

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

  if (!ready) return null;
  if (!data) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-lg">Bouquet not found. The link is wrong or incomplete.</p>
        <Link href="/create" className="btn btn-primary">Create a Bouquet</Link>
      </main>
    );
  }

  const card = CARDS.find((c) => c.id === data.card) || CARDS[0];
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
        className={`relative z-10 mx-auto flex min-h-screen flex-col items-center justify-center gap-6 px-5 py-10 text-center ${
          opened ? "max-w-4xl" : "max-w-xl"
        }`}
      >
        {/* Closed card: fades out with plain CSS once the gift is opened (it stays mounted, nothing is rebuilt). */}
        <div
          className={`flex flex-col items-center gap-4 rounded-3xl bg-white/80 px-6 py-8 shadow-lg backdrop-blur-sm transition-[opacity,transform] duration-500 ${
            opened ? "pointer-events-none absolute translate-y-10 scale-90 opacity-0" : ""
          }`}
          aria-hidden={opened}
        >
              <div className={`transition-opacity duration-300 ${opening ? "opacity-0" : "opacity-100"}`}>
                <p className="font-script text-4xl text-rose-700">
                  {data.to ? `For you, ${data.to}` : "You have a bouquet"}
                </p>
                {data.from && <p className="mt-1 text-rose-900/70">from {data.from}</p>}
              </div>
              <button
                onClick={open}
                disabled={opening}
                aria-label="Open the gift"
                className="w-72 max-w-full cursor-pointer transition-transform hover:scale-[1.02] disabled:cursor-default disabled:hover:scale-100"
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
              <button
                onClick={open}
                disabled={opening}
                className={`btn btn-primary text-lg transition-opacity duration-300 ${opening ? "pointer-events-none opacity-0" : "opacity-100"}`}
              >
                Open the gift
              </button>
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
              {/* Bouquet: stays put on desktop (left) while the letter column fills in on the right */}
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
                className="w-72 shrink-0 drop-shadow-xl md:w-80 lg:w-96"
              />
              <div ref={letterRef} className={`${showLetter ? "flex" : "hidden md:flex"} w-full scroll-mt-4 flex-col items-center gap-5 md:w-[26rem]`}>
                {showLetter && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8 }}
                      className={`w-full rounded-2xl border-2 p-6 text-left shadow-lg ${card.cls}`}
                    >
                      {data.to && <p className="font-script text-3xl">Dear {data.to},</p>}
                      {data.letter?.trim() && (
                        <p className="mt-3 whitespace-pre-wrap font-script text-2xl leading-snug">{data.letter}</p>
                      )}
                      {data.from && <p className="mt-5 text-right font-script text-3xl">— {data.from}</p>}
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6, duration: 0.6 }}
                      className="flex flex-wrap justify-center gap-3"
                    >
                      <Link href="/create" className="btn btn-primary">Create your own bouquet</Link>
                      <button onClick={replay} className="btn btn-ghost">Watch again</button>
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

export default function ViewPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={null}>
        <ViewInner />
      </Suspense>
    </MotionConfig>
  );
}
