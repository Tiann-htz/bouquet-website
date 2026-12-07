"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { motion, useReducedMotion } from "framer-motion";
import ClientBouquet from "@/components/ClientBouquet";
import { FILLER_TYPES } from "@/components/Bouquet";
import { Background, BACKGROUNDS } from "@/components/Backgrounds";
import Envelope from "@/components/Envelope";
import { WRAPPER_STYLES, RIBBON_STYLES } from "@/components/Wrapper";
import { encodeBouquet } from "@/lib/encode";
import {
  FLOWER_TYPES,
  FLOWER_COLORS,
  MAX_FLOWERS,
  WRAPPERS,
  RIBBONS,
  CARDS,
  MUSIC,
  MUSIC_GROUPS,
  ENVELOPES,
  ENVELOPE_PLAIN_COLORS,
  DEFAULT_BOUQUET,
} from "@/lib/data";

// Same order as the Flow in PLAN.md. Photos and voice message join the Letter step in Phase 11 (needs the database).
const STEPS = ["Bouquet", "Letter", "Names", "Look", "Music", "Send"];
const LAST = STEPS.length - 1;
// The sticky preview on phones only shows on the steps that change how it looks.
const PREVIEW_STEPS = [0, 3];

function Section({ title, hint, children }) {
  return (
    <div className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-rose-200/60">
      <h3 className="font-serif text-lg font-bold text-rose-900">{title}</h3>
      {hint && <p className="mt-0.5 text-sm text-rose-900/70">{hint}</p>}
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button onClick={onClick} aria-pressed={!!active} className={`btn ${active ? "btn-primary" : "btn-ghost"} !px-4 !py-2`}>
      {children}
    </button>
  );
}

function Swatch({ color, active, onClick, label, size = "h-9 w-9" }) {
  return (
    <button
      onClick={onClick}
      style={{ background: color }}
      aria-label={label}
      aria-pressed={!!active}
      className={`${size} rounded-full border-2 shadow ring-1 ring-rose-300 transition hover:scale-110 ${
        active ? "border-rose-600" : "border-white"
      }`}
    />
  );
}

export default function CreatePage() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(0); // 0 = first load (no animation), 1 = moving forward, -1 = moving back
  const reduce = useReducedMotion();
  const [data, setData] = useState(DEFAULT_BOUQUET);
  const [pickType, setPickType] = useState("rose");
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState("");
  const audioRef = useRef(null);

  const set = (patch) => setData((d) => ({ ...d, ...patch }));

  useEffect(() => {
    if (step === LAST) {
      setLink(`${window.location.origin}/view?d=${encodeBouquet(data)}`);
    }
  }, [step, data]);

  useEffect(() => () => audioRef.current?.pause(), []);

  // go to a step: stop any music preview and start at the top of the new step
  function goTo(i) {
    const next = Math.min(LAST, Math.max(0, i));
    if (next !== 4) audioRef.current?.pause();
    setDir(next >= step ? 1 : -1); // slide direction of the step transition
    setStep(next);
    window.scrollTo({ top: 0 });
  }

  function addFlower(color) {
    if (data.flowers.length >= MAX_FLOWERS) return;
    set({ flowers: [...data.flowers, { type: pickType, color }] });
  }
  function removeFlower(i) {
    set({ flowers: data.flowers.filter((_, idx) => idx !== i) });
  }
  // old links have no `fillers` field: treat that as "all fillers"
  const fillerIds = data.fillers || FILLER_TYPES.map((f) => f.id);
  function toggleFiller(id) {
    set({ fillers: fillerIds.includes(id) ? fillerIds.filter((x) => x !== id) : [...fillerIds, id] });
  }

  function previewMusic(track) {
    audioRef.current?.pause();
    if (!track.src) return;
    const a = new Audio(track.src);
    a.volume = 0.6;
    a.play().catch(() => {});
    audioRef.current = a;
  }

  function pickMusic(track) {
    set({ music: track.id });
    previewMusic(track);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  const mailto = `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(
    `A bouquet for you${data.from ? " from " + data.from : ""}`
  )}&body=${encodeURIComponent(`${data.to ? "Hi " + data.to + ",\n\n" : ""}I made something for you: ${link}`)}`;

  const card = CARDS.find((c) => c.id === data.card) || CARDS[0];
  const bgDef = BACKGROUNDS.find((b) => b.id === data.background) || BACKGROUNDS[0];
  const bgColor = data.bgColor || bgDef.colors[0];
  const envDef = ENVELOPES.find((e) => e.id === data.envelope) || ENVELOPES[0];
  const envColor = envDef.id === "plain" ? data.envColor || envDef.color : envDef.color;

  const previewWrap = `${
    PREVIEW_STEPS.includes(step) ? "sticky top-0 z-20 -mx-4 bg-[#fff7f5]/[0.97] px-4 py-2 backdrop-blur" : "hidden"
  } md:sticky md:top-6 md:z-auto md:mx-0 md:block md:self-start md:bg-transparent md:p-0 md:backdrop-blur-none`;

  return (
    <main className="mx-auto max-w-5xl overflow-x-clip px-4 pb-28 pt-6 md:pb-10">
      <header className="mb-4 flex items-center justify-between">
        <Link href="/" className="font-serif text-2xl font-bold text-rose-900">
          The Bouquet
        </Link>
        <span className="text-sm text-rose-800/70">
          Step {step + 1} of {STEPS.length}: {STEPS[step]}
        </span>
      </header>

      <nav aria-label="Steps" className="mb-6">
        <ol className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1">
              <button
                onClick={() => goTo(i)}
                aria-current={i === step ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${s}`}
                className="-my-2 w-full py-3 text-left"
              >
                <span className={`block h-2 rounded-full transition-colors duration-300 ${i <= step ? "bg-rose-500" : "bg-rose-200"}`} />
                <span
                  className={`mt-1 hidden text-xs sm:block ${i === step ? "font-semibold text-rose-900" : "text-rose-900/50"}`}
                >
                  {s}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid gap-6 md:grid-cols-2 md:gap-8">
        {/* Live preview: compact and sticky on phones, big on desktop */}
        <div className={previewWrap}>
          <div className="relative mx-auto h-[38svh] w-[calc(38svh*0.6)] overflow-hidden rounded-3xl shadow-sm md:aspect-[3/5] md:h-auto md:w-full md:max-w-sm">
            <div className="absolute inset-0">
              <Background id={bgDef.id} color={bgColor} uid="create-prev" layout="mobile" animate />
            </div>
            <div className="relative flex h-full items-center justify-center p-2 md:p-4">
              <ClientBouquet
                flowers={data.flowers}
                fillers={fillerIds}
                wrapper={data.wrapper}
                wrapperStyle={data.wrapperStyle}
                ribbon={data.ribbon}
                ribbonStyle={data.ribbonStyle}
                extra={data.extra}
                hearts={data.hearts}
                className="h-full w-full"
              />
            </div>
          </div>
        </div>

        {/* Step panel */}
        <section className="flex flex-col gap-4">
          {/* Only the step content animates (transform + opacity). The fixed Back/Next bar below stays outside it,
              because a transformed parent would break `position: fixed`. dir = 0 on first load: no animation, so SSR content is never hidden. */}
          <motion.div
            key={step}
            className="flex flex-col gap-4"
            initial={dir === 0 ? false : { opacity: 0, x: reduce ? 0 : dir * 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduce ? 0.15 : 0.28, ease: "easeOut" }}
          >
          {step === 0 && (
            <>
              <h2 className="font-serif text-2xl font-bold text-rose-950">Make your bouquet</h2>

              <Section title="Flowers" hint={`Pick a flower, then a color to add it (${data.flowers.length}/${MAX_FLOWERS}).`}>
                <div className="flex flex-wrap gap-2">
                  {FLOWER_TYPES.map((t) => (
                    <Chip key={t.id} active={pickType === t.id} onClick={() => setPickType(t.id)}>
                      {t.label}
                    </Chip>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  {FLOWER_COLORS[pickType].map((c) => (
                    <Swatch key={c} color={c} size="h-10 w-10" onClick={() => addFlower(c)} label={`Add ${pickType} ${c}`} />
                  ))}
                </div>
                <div>
                  <p className="mb-2 text-sm text-rose-900/70">In your bouquet (tap to remove)</p>
                  <div className="flex flex-wrap gap-2">
                    {data.flowers.length === 0 && <span className="text-sm text-rose-900/50">None yet</span>}
                    {data.flowers.map((f, i) => (
                      <button
                        key={i}
                        onClick={() => removeFlower(i)}
                        className="flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm shadow-sm hover:bg-rose-50"
                      >
                        <span className="h-3 w-3 rounded-full ring-1 ring-black/20" style={{ background: f.color }} />
                        {f.type} ✕
                      </button>
                    ))}
                  </div>
                </div>
              </Section>

              <Section title="Fillers" hint="Tap to add or remove.">
                <div className="flex flex-wrap gap-2">
                  {FILLER_TYPES.map((f) => (
                    <Chip key={f.id} active={fillerIds.includes(f.id)} onClick={() => toggleFiller(f.id)}>
                      {f.label}
                    </Chip>
                  ))}
                </div>
              </Section>

              <Section title="Wrapper">
                <div className="flex flex-wrap gap-2">
                  {WRAPPERS.map((w) => (
                    <Chip key={w.id} active={data.wrapper === w.id} onClick={() => set({ wrapper: w.id })}>
                      {w.label}
                    </Chip>
                  ))}
                </div>
                <p className="text-sm text-rose-900/70">Style</p>
                <div className="flex flex-wrap gap-2">
                  {WRAPPER_STYLES.map((s) => (
                    <Chip key={s.id} active={(data.wrapperStyle || "layered") === s.id} onClick={() => set({ wrapperStyle: s.id })}>
                      {s.label}
                    </Chip>
                  ))}
                </div>
              </Section>

              <Section title="Ribbon">
                <div className="flex flex-wrap gap-3">
                  {RIBBONS.map((c) => (
                    <Swatch key={c} color={c} active={data.ribbon === c} onClick={() => set({ ribbon: c })} label={`Ribbon ${c}`} />
                  ))}
                </div>
                <p className="text-sm text-rose-900/70">Style</p>
                <div className="flex flex-wrap gap-2">
                  {RIBBON_STYLES.map((s) => (
                    <Chip key={s.id} active={(data.ribbonStyle || "satin") === s.id} onClick={() => set({ ribbonStyle: s.id })}>
                      {s.label}
                    </Chip>
                  ))}
                </div>
              </Section>

              <Section title="Extras">
                <p className="text-sm text-rose-900/70">Beside the bouquet</p>
                <div className="flex flex-wrap gap-2">
                  {[["none", "None"], ["teddy", "Teddy bear"], ["cat", "Cat"], ["bear", "Bear"], ["otter", "Otter"]].map(([id, label]) => (
                    <Chip key={id} active={(data.extra || "none") === id} onClick={() => set({ extra: id })}>
                      {label}
                    </Chip>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-sm text-rose-900/80">
                  <input type="checkbox" checked={!!data.hearts} onChange={(e) => set({ hearts: e.target.checked })} />
                  Heart stickers on the bouquet
                </label>
              </Section>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="font-serif text-2xl font-bold text-rose-950">Your letter</h2>
              <p className="text-sm text-rose-900/70">Write this yourself. Straight from the heart. 💌</p>
              <textarea
                value={data.letter}
                onChange={(e) => set({ letter: e.target.value })}
                rows={12}
                maxLength={1500}
                placeholder="My love,..."
                className="field font-script text-2xl leading-snug"
              />
              <span className="text-right text-xs text-rose-900/60">{data.letter.length}/1500</span>
              <p className="rounded-xl bg-rose-100/70 p-3 text-sm text-rose-900/80">
                Photos and a voice message are coming in a later step (they need a database).
              </p>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-serif text-2xl font-bold text-rose-950">Who is it for?</h2>
              <Section title="Names">
                <label className="flex flex-col gap-1 text-sm">
                  To
                  <input className="field" value={data.to} onChange={(e) => set({ to: e.target.value })} placeholder="Their name" />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  From
                  <input className="field" value={data.from} onChange={(e) => set({ from: e.target.value })} placeholder="Your name" />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  Their email (optional)
                  <input className="field" type="email" value={data.email} onChange={(e) => set({ email: e.target.value })} placeholder="name@email.com" />
                </label>
              </Section>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="font-serif text-2xl font-bold text-rose-950">Choose the look</h2>

              <Section title="Envelope" hint="Sealed with wax. Pick a pattern or a plain color.">
                <div className="grid grid-cols-3 gap-2">
                  {ENVELOPES.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => set({ envelope: e.id, envColor: "" })}
                      aria-pressed={envDef.id === e.id}
                      className={`rounded-xl border-2 bg-white/80 p-2 text-center ${
                        envDef.id === e.id ? "border-rose-500 ring-2 ring-rose-300" : "border-white"
                      }`}
                      aria-label={`${e.label} envelope`}
                    >
                      <svg viewBox="-160 -110 320 220" className="w-full">
                        <Envelope
                          color={e.id === envDef.id ? envColor : e.color}
                          variant={e.id}
                          pattern={e.id !== "plain"}
                          id={`env-pick-${e.id}`}
                          open={0}
                        />
                      </svg>
                      <span className="block pt-1 text-xs text-rose-900">{e.label}</span>
                    </button>
                  ))}
                </div>
                {envDef.id === "plain" && (
                  <div>
                    <p className="mb-2 text-sm text-rose-900/70">Envelope color</p>
                    <div className="flex flex-wrap gap-3">
                      {ENVELOPE_PLAIN_COLORS.map((c) => (
                        <Swatch key={c} color={c} active={envColor === c} onClick={() => set({ envColor: c })} label={`Envelope color ${c}`} />
                      ))}
                    </div>
                  </div>
                )}
              </Section>

              <Section title="Card design">
                <div className="grid grid-cols-2 gap-3">
                  {CARDS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => set({ card: c.id })}
                      aria-pressed={data.card === c.id}
                      className={`rounded-xl border-2 p-4 text-left font-script text-xl ${c.cls} ${
                        data.card === c.id ? "ring-4 ring-rose-400" : ""
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </Section>

              <Section title="Scene background" hint="Shown behind the bouquet.">
                <div className="grid grid-cols-4 gap-2">
                  {BACKGROUNDS.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => set({ background: b.id, bgColor: "" })}
                      aria-pressed={bgDef.id === b.id}
                      className={`overflow-hidden rounded-xl border-2 bg-white text-center ${
                        bgDef.id === b.id ? "border-rose-500 ring-2 ring-rose-300" : "border-white"
                      }`}
                      aria-label={b.label}
                    >
                      <div className="aspect-[3/5] w-full">
                        <Background id={b.id} uid={`pick-${b.id}`} layout="mobile" />
                      </div>
                      <span className="flex min-h-9 items-center justify-center px-1 py-1 text-xs leading-tight text-rose-900">{b.label}</span>
                    </button>
                  ))}
                </div>
                <div>
                  <p className="mb-2 text-sm text-rose-900/70">Color (optional)</p>
                  <div className="flex flex-wrap gap-3">
                    {bgDef.colors.map((c) => (
                      <Swatch key={c} color={c} active={bgColor === c} onClick={() => set({ bgColor: c })} label={`Background color ${c}`} />
                    ))}
                  </div>
                </div>
              </Section>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="font-serif text-2xl font-bold text-rose-950">Background music</h2>
              <p className="text-sm text-rose-900/70">Tap a song to preview it. It plays for them after they open the gift.</p>
              <div className="flex flex-col gap-4">
                {MUSIC.filter((m) => m.id === "none").map((m) => (
                  <button
                    key={m.id}
                    onClick={() => pickMusic(m)}
                    aria-pressed={data.music === m.id}
                    className={`btn text-left ${data.music === m.id ? "btn-primary" : "btn-ghost"}`}
                  >
                    🔇 {m.label}
                  </button>
                ))}
                {MUSIC_GROUPS.map((g) => (
                  <div key={g.id} className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-rose-900/60">{g.label}</h3>
                    {MUSIC.filter((m) => m.group === g.id).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => pickMusic(m)}
                        aria-pressed={data.music === m.id}
                        className={`btn text-left ${data.music === m.id ? "btn-primary" : "btn-ghost"}`}
                      >
                        🎵 {m.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </>
          )}

          {step === LAST && (
            <>
              <h2 className="font-serif text-2xl font-bold text-rose-950">Preview and send</h2>
              <div className={`rounded-2xl border-2 p-6 shadow ${card.cls}`}>
                {data.to && <p className="font-script text-2xl">Dear {data.to},</p>}
                <p className="mt-2 whitespace-pre-wrap font-script text-xl leading-snug">
                  {data.letter || "(No letter yet)"}
                </p>
                {data.from && <p className="mt-4 text-right font-script text-2xl">— {data.from}</p>}
              </div>

              <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/70 p-4">
                {link && <QRCodeSVG value={link} size={150} />}
                <p className="text-xs text-rose-900/60">Save the QR code or copy the link</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={copyLink} className="btn btn-primary">
                  {copied ? "Copied ✓" : "Copy link"}
                </button>
                {link && (
                  <a href={link} target="_blank" rel="noreferrer" className="btn btn-ghost">
                    Open as recipient
                  </a>
                )}
                {data.email && (
                  <a href={mailto} className="btn btn-ghost">
                    Send via email
                  </a>
                )}
              </div>
              <p className="text-xs text-rose-900/60">
                Note: the link gets shorter once a database is added. For now the data lives inside the link.
              </p>
            </>
          )}
        </motion.div>

          {/* Back / Next: pinned to the bottom on phones so Next is always in reach */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rose-200/70 bg-white/[0.97] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:static md:z-auto md:mt-2 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <div className="mx-auto flex max-w-5xl justify-between md:max-w-none">
              <button onClick={() => goTo(step - 1)} disabled={step === 0} className="btn btn-ghost disabled:opacity-40">
                Back
              </button>
              {step < LAST && (
                <button onClick={() => goTo(step + 1)} className="btn btn-primary">
                  Next
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
