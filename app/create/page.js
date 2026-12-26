"use client";
import { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, Check, CircleCheck, Copy, Download, ExternalLink, Info, LoaderCircle, Mail, Music, Share2, VolumeX, X } from "lucide-react";
import GiftCard from "@/components/GiftCard";
import Image from "next/image";
import Button3D from "@/components/Button3D";
import { SITE_NAME } from "@/lib/site";
import { qrSvg } from "@/lib/qrStyle";
import { motion, useReducedMotion } from "framer-motion";
import ClientBouquet from "@/components/ClientBouquet";
import { FILLER_TYPES } from "@/components/Bouquet";
import { Background, BACKGROUNDS } from "@/components/Backgrounds";
import Envelope from "@/components/Envelope";
import { WRAPPER_STYLES, RIBBON_STYLES } from "@/components/Wrapper";
import { compressPhoto, uploadPhoto } from "@/lib/photos";
import VoiceRecorder from "@/components/VoiceRecorder";
import { FlowerThumb, FillerThumb, WrapperThumb, RibbonThumb } from "@/components/PartThumbs";
import { MAX_PHOTOS } from "@/lib/sanitize";
import { encodeBouquet } from "@/lib/encode";
import {
  FLOWER_TYPES,
  FLOWER_COLORS,
  MAX_FLOWERS,
  WRAPPERS,
  RIBBONS,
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
// The Bouquet step shows one part at a time, so the desktop screen never needs scrolling.
const PARTS = ["Wrapper", "Flowers", "Fillers", "Ribbon", "Extras"];
const PART_TITLES = ["Choose the wrapper", "Pick your flowers", "Add some fillers", "Pick a ribbon", "Any extras?"];
const MIN_FLOWERS = 3;

function Section({ title, hint, className = "", footer, bare, children }) {
  return (
    <div className={bare ? className : `rounded-3xl bg-white/80 p-5 shadow-[0_4px_0_#f9c5d8] ring-1 ring-rose-200/70 ${className}`}>
      {title && (
        <h3 className={`font-[family-name:var(--font-ui)] font-semibold text-rose-900 ${bare ? "text-lg" : "text-xl"}`}>{title}</h3>
      )}
      {hint && <p className="mt-0.5 text-sm text-rose-900/70">{hint}</p>}
      <div className={`${title || hint ? "mt-3 " : ""}flex flex-col gap-3`}>{children}</div>
      {footer && <div className="mt-4 border-t border-rose-200/70 pt-4">{footer}</div>}
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <Button3D size="sm" variant={active ? "pink" : "white"} onClick={onClick} aria-pressed={!!active}>
      {children}
    </Button3D>
  );
}

const TILE_GRID = "grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2.5 md:grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] 2xl:grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] 2xl:gap-4";
const TILE_GRID_SM = "grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2.5 md:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] md:gap-3 2xl:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] 2xl:gap-4";
const FLOWER_COLOR_NAMES = {
  // The first (default) color of a flower has no color word: it is just "Rose" / "Tulip".
  // (A "Red Tulip" tile looks pink on screen and confuses people.)
  "#e11d48": "",
  "#f43f5e": "",
  "#f472b6": "Pink",
  "#fb923c": "Orange",
  "#f8fafc": "White",
  "#a855f7": "Purple",
  "#c084fc": "Lavender",
  "#facc15": "Yellow",
  "#f59e0b": "Golden",
  "#ffffff": "White",
  "#fde68a": "Yellow",
  "#fbcfe8": "Pink",
  "#bfdbfe": "Blue",
};
const RIBBON_NAMES = { "#be123c": "Red", "#ffffff": "White", "#facc15": "Yellow", "#1e3a8a": "Blue", "#16a34a": "Green" };
// A white ribbon (especially the thin twine bow) disappears on the pale pink tile, so light ribbons get a deeper backdrop.
const RIBBON_LIGHT = ["#ffffff"];
const RIBBON_TILE_DARK = "bg-[#b58a9a]";

// A picture button: the real SVG of the part + its name. active = undefined for "add" buttons, true/false for pick buttons.
function Tile({ label, active, onClick, ariaLabel, ratio = "aspect-square", bg = "bg-[#f4e1e8]", children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || label}
      aria-pressed={active === undefined ? undefined : !!active}
      className={`flex flex-col items-center gap-1 rounded-2xl border-2 bg-white/90 p-1.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 ${
        active ? "border-rose-500 ring-2 ring-rose-300" : "border-white"
      }`}
    >
      <span className={`block w-full overflow-hidden rounded-xl ${bg} ${ratio}`}>{children}</span>
      <span className="font-[family-name:var(--font-ui)] text-xs font-semibold leading-tight text-rose-900 md:text-sm">{label}</span>
    </button>
  );
}

// A Tile with a number badge (how many are in the bouquet) and a "−" button that removes one.
function CountTile({ label, active, count = 0, onClick, onMinus, ariaLabel, children }) {
  return (
    <div className="relative">
      <Tile label={label} ariaLabel={ariaLabel} active={active !== undefined ? active : count > 0} onClick={onClick}>
        {children}
      </Tile>
      {count > 0 && (
        <span className="pointer-events-none absolute right-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-500 px-1.5 font-[family-name:var(--font-ui)] text-sm font-bold text-white shadow">
          {count}
        </span>
      )}
      {count > 0 && onMinus && (
        <button
          type="button"
          onClick={onMinus}
          aria-label={`Remove one ${label}`}
          className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-lg font-bold leading-none text-rose-600 shadow ring-1 ring-rose-300 hover:bg-rose-50"
        >
          −
        </button>
      )}
    </div>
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
  const [part, setPart] = useState(0); // which part of the Bouquet step is showing
  const [pickType, setPickType] = useState(null); // flower type whose colors are showing (null = none yet)
  const [selected, setSelected] = useState(null); // index of the placed flower being changed (null = adding new ones)
  const [wrapperPicked, setWrapperPicked] = useState(false); // wrapper colors and the wrapper itself show only after a style is tapped
  const [data, setData] = useState(DEFAULT_BOUQUET);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== "undefined" && !!navigator.share), []);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0); // 0..100, progress of the whole photo upload (all selected photos together)
  const [photoError, setPhotoError] = useState("");
  const [link, setLink] = useState("");
  const [saving, setSaving] = useState(false);
  const [mailState, setMailState] = useState("idle"); // idle | sending | sent | or an error code from /api/email
  const saveRef = useRef({ key: "", promise: null }); // a bouquet version is saved once, even if the effect runs twice
  const audioRef = useRef(null);
  // The bouquet logo for the middle of the QR: undefined = still loading, "" = could not load (the QR is drawn without it).
  const [qrLogo, setQrLogo] = useState(undefined);
  useEffect(() => {
    let alive = true;
    fetch("/logo.png")
      .then((r) => r.blob())
      .then(
        (blob) =>
          new Promise((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(String(fr.result));
            fr.onerror = reject;
            fr.readAsDataURL(blob);
          }),
      )
      .then((url) => alive && setQrLogo(url))
      .catch(() => alive && setQrLogo(""));
    return () => {
      alive = false;
    };
  }, []);
  const qrMarkup = useMemo(() => (link && qrLogo !== undefined ? qrSvg(link, { logoHref: qrLogo, px: 600 }) : null), [link, qrLogo]);



  const set = (patch) => setData((d) => ({ ...d, ...patch }));

  // The email is only for the "Send via email" button: it never goes into the link or the saved bouquet.
  const publicData = { ...data };
  delete publicData.email;
  const publicKey = JSON.stringify(publicData);

  // On the last step the bouquet is saved online and the link becomes short (/view/<id>).
  useEffect(() => {
    if (step !== LAST) return;
    if (saveRef.current.key !== publicKey) {
      const origin = window.location.origin;
      const longLink = `${origin}/view?d=${encodeBouquet(JSON.parse(publicKey))}`;
      const promise = fetch("/api/bouquet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: publicKey,
      })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then(({ id }) => `${origin}/view/${id}`)
        .catch(() => longLink); // if saving fails, the long link still works
      saveRef.current = { key: publicKey, promise };
    }
    let cancelled = false;
    setSaving(true);
    setLink("");
    saveRef.current.promise.then((url) => {
      if (cancelled) return;
      setLink(url);
      setSaving(false);
    });
    return () => {
      cancelled = true;
    };
  }, [step, publicKey]);

  useEffect(() => () => audioRef.current?.pause(), []);

  // a new link or a new address means the "sent" / error message no longer applies
  useEffect(() => {
    setMailState("idle");
  }, [link, data.email]);


  // Which steps are finished. Look and Music always have a valid choice (defaults / "none"), so they never block.
  // The Letter step needs a written letter or a voice message; Names needs both "To" and "From" (email stays optional).
  const stepDone = [
    wrapperPicked && data.flowers.length >= MIN_FLOWERS,
    data.letter.trim().length > 0 || !!data.voice,
    data.to.trim().length > 0 && data.from.trim().length > 0,
    true,
    true,
    true,
  ];
  // The furthest step that can be opened: the first unfinished step, or the last step when everything required is done.
  // Going back is always allowed. Going forward never jumps past an unfinished step.
  let maxStep = 0;
  while (maxStep < LAST && stepDone[maxStep]) maxStep++;

  // go to a step: stop any music preview and start at the top of the new step
  function goTo(i) {
    const next = Math.min(LAST, Math.max(0, i));
    if (next > Math.max(maxStep, step)) return; // locked: an earlier required step is not finished yet
    if (next !== 4) audioRef.current?.pause();
    setDir(next >= step ? 1 : -1); // slide direction of the step transition
    setStep(next);
    window.scrollTo({ top: 0 });
  }

  // Next / Back walk through the parts of the Bouquet step first, then move to the next / previous step.
  const lastPart = PARTS.length - 1;
  const partOk = !(step === 0 && ((part === 0 && !wrapperPicked) || (part === 1 && data.flowers.length < MIN_FLOWERS)));
  // Inside the Bouquet step, Next only checks the part you are on (wrapper, then 3+ flowers). The whole step is checked on its last part.
  const canNext = partOk && (step === 0 && part < lastPart ? true : stepDone[step]);
  function nextClick() {
    if (step === 0 && part < lastPart) {
      setDir(1);
      setPart(part + 1);
      window.scrollTo({ top: 0 });
    } else goTo(step + 1);
  }
  function backClick() {
    if (step === 0 && part > 0) {
      setDir(-1);
      setPart(part - 1);
      window.scrollTo({ top: 0 });
    } else {
      if (step === 1) setPart(lastPart);
      goTo(step - 1);
    }
  }

  function addFlower(type, color) {
    if (data.flowers.length >= MAX_FLOWERS) return;
    set({ flowers: [...data.flowers, { type, color }] });
  }
  function removeFlower(i) {
    setSelected(null);
    set({ flowers: data.flowers.filter((_, idx) => idx !== i) });
  }
  // swap a flower in place, so the others do not move
  function changeFlower(i, type, color) {
    set({ flowers: data.flowers.map((f, idx) => (idx === i ? { type, color } : f)) });
  }
  const flowerCount = (type, color) => data.flowers.filter((f) => f.type === type && (color === undefined || f.color === color)).length;
  function removeOne(type, color) {
    const i = data.flowers.map((f) => f.type + f.color).lastIndexOf(type + color);
    if (i >= 0) removeFlower(i);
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

  // Photos: shrink in the browser, upload one by one, keep only the returned URLs in the bouquet.
  const photos = data.photos || [];
  async function addPhotos(fileList) {
    const room = MAX_PHOTOS - photos.length;
    const files = Array.from(fileList || []).slice(0, Math.max(0, room));
    if (files.length === 0) return;
    setPhotoError("");
    setUploadPct(0);
    setUploading(true);
    const added = [];
    let failed = 0;
    // Progress of the whole batch: each photo is worth the same share. Shrinking it is the first 30% of its share,
    // sending it (real bytes sent) is the other 70%. The bar only ever moves forward.
    const share = 100 / files.length;
    const report = (i, within) => setUploadPct((cur) => Math.max(cur, Math.min(100, Math.round(share * (i + within)))));
    for (let i = 0; i < files.length; i++) {
      try {
        const small = await compressPhoto(files[i]);
        report(i, 0.3);
        added.push(await uploadPhoto(small, (f) => report(i, 0.3 + 0.7 * f)));
      } catch (err) {
        failed++;
        report(i, 1);
        if (err?.message === "too_many") break;
      }
    }
    setUploadPct(100);
    setData((d) => ({ ...d, photos: [...(d.photos || []), ...added].slice(0, MAX_PHOTOS) }));
    if (failed > 0) setPhotoError("Some photos could not be added. Try a JPG or PNG photo and check your internet.");
    else if (fileList.length > files.length) setPhotoError(`Only ${MAX_PHOTOS} photos fit. The rest were skipped.`);
    setUploading(false);
  }
  function removePhoto(i) {
    set({ photos: photos.filter((_, idx) => idx !== i) });
  }

  // Save the QR as a PNG: the same design, drawn big and sharp (1200px) with the white border, so it scans easily and prints well.
  async function downloadQr() {
    if (!link) return;
    const svg = qrSvg(link, { logoHref: qrLogo || "", px: 1200 });
    if (!svg) return;
    const slug = (data.to || "").trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20);
    const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const img = new window.Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = svgUrl;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1200;
      canvas.getContext("2d").drawImage(img, 0, 0, 1200, 1200);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = slug ? `bouquet-qr-${slug}.png` : "bouquet-qr.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  }

  async function shareLink() {
    try {
      // link only: the preview card (For you, {name} + QR) already says who it is for, so no extra "A bouquet for..." text in the message
      await navigator.share({ url: link });
    } catch {}
  }

  async function copyLink() {

    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  // Only a saved short link (/view/<id>) can be emailed by the server. The long fallback link uses the mailto button instead.
  const savedId = link.match(/\/view\/([A-Za-z0-9_-]{8,32})$/)?.[1] || "";
  async function sendEmail() {
    if (!savedId || mailState === "sending") return;
    setMailState("sending");
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: savedId, email: data.email, to: data.to, from: data.from }),
      });
      if (res.ok) setMailState("sent");
      else setMailState((await res.json().catch(() => ({}))).error || "send_failed");
    } catch {
      setMailState("send_failed");
    }
  }
  const MAIL_ERRORS = {
    bad_request: "That email address does not look right.",
    too_many_requests: "Too many tries. Wait a minute and try again.",
    already_sent: "This gift was already emailed to that address.",
    not_configured: "Email sending is not set up yet. Use the mail app button instead.",
  };
  const mailError = !["idle", "sending", "sent"].includes(mailState)
    ? MAIL_ERRORS[mailState] || "Could not send the email. Try the mail app button instead."
    : "";


  const mailto = `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(
    `A bouquet for you${data.from ? " from " + data.from : ""}`
  )}&body=${encodeURIComponent(`${data.to ? "Hi " + data.to + ",\n\n" : ""}I made something for you: ${link}`)}`;

  // Back / Next buttons, attached to the bottom of each section card on every screen size.
  const navRow = (
    <div className="flex justify-between">
      {(step > 0 || part > 0) && (
        <Button3D variant="white" onClick={backClick}>
          <ArrowLeft aria-hidden="true" />
          Back
        </Button3D>
      )}
      {step < LAST && (
        <Button3D onClick={nextClick} disabled={!canNext} className="ml-auto">
          Next
          <ArrowRight aria-hidden="true" />
        </Button3D>
      )}
    </div>
  );


  const bgDef = BACKGROUNDS.find((b) => b.id === data.background) || BACKGROUNDS[0];
  const bgColor = data.bgColor || bgDef.colors[0];
  const envDef = ENVELOPES.find((e) => e.id === data.envelope) || ENVELOPES[0];
  const envColor = envDef.id === "plain" ? data.envColor || envDef.color : envDef.color;

  const previewWrap = `${
    PREVIEW_STEPS.includes(step) ? "sticky top-0 z-20 -mx-4 bg-[#fff7f5]/[0.97] px-4 py-2" : "hidden"
  } md:sticky md:top-6 md:z-auto md:mx-0 md:block md:self-start md:bg-transparent md:p-0`;

  return (
    <main className="mx-auto max-w-[96rem] overflow-x-clip px-4 pb-6 pt-5 sm:px-6 md:pb-4">
      <header className="mb-5 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2" aria-label={`${SITE_NAME} home`}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white shadow-[0_2px_0_#f9c5d8] ring-1 ring-rose-200">
            <Image src="/logo.png" alt="" width={28} height={28} className="h-7 w-7" />
          </span>
          <span className="font-[family-name:var(--font-ui)] text-sm font-semibold leading-tight text-rose-900 sm:text-base">{SITE_NAME}</span>
        </Link>
        <h1 className="font-[family-name:var(--font-brush)] text-3xl leading-none text-rose-600 [text-shadow:0_2px_0_#f9c5d8] sm:text-4xl">Create</h1>
      </header>

      <nav aria-label="Steps" className="mb-6 md:mb-4">
        <ol className="flex gap-2">
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1">
              <button
                onClick={() => goTo(i)}
                disabled={i > Math.max(maxStep, step)}
                aria-current={i === step ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${s}`}
                className="-my-2 w-full py-3 text-left disabled:cursor-not-allowed"
              >
                <span
                  className={`block h-2.5 rounded-full transition-colors duration-300 ${
                    i <= step ? "bg-rose-500 shadow-[0_2px_0_#b8164f]" : "bg-rose-200"
                  }`}
                />
                <span
                  className={`mt-1.5 block font-[family-name:var(--font-ui)] text-[0.7rem] sm:text-sm ${
                    i === step ? "font-semibold text-rose-700" : i < step ? "text-rose-900/70" : "text-rose-900/40"
                  }`}
                >
                  {s}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid gap-5 md:grid-cols-[minmax(18rem,32rem)_minmax(0,1fr)] md:gap-8 xl:gap-10">
        {/* Live preview: compact and sticky on phones, big on desktop */}
        <div className={previewWrap}>
          <div className="relative mx-auto h-[32svh] w-[min(100%,calc(32svh*0.8))] overflow-hidden rounded-3xl shadow-sm md:aspect-[4/5] md:h-auto md:w-[min(100%,calc((100svh-7rem)*0.8))]">
            <div className="absolute inset-0">
              <Background id={bgDef.id} color={bgColor} uid="create-prev" layout="mobile" animate />
            </div>
            <div className="relative flex h-full items-center justify-center p-2 md:p-4">
              <ClientBouquet
                flowers={data.flowers}
                highlight={step === 0 && part === 1 && selected !== null ? selected : -1}
                fillers={fillerIds}
                wrapper={data.wrapper}
                wrapperStyle={data.wrapperStyle}
                ribbon={data.ribbon}
                ribbonStyle={data.ribbonStyle}
                extra={data.extra}
                hearts={data.hearts}
                showWrapper={wrapperPicked}
                showBow={wrapperPicked}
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
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-[family-name:var(--font-brush)] text-3xl text-rose-600">{PART_TITLES[part]}</h2>
                <span className="font-[family-name:var(--font-ui)] text-sm text-rose-900/60">
                  {part + 1} of {PARTS.length}: {PARTS[part]}
                </span>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Section
                  title="Flowers"
                  className={`lg:col-span-2 ${part === 1 ? "" : "hidden"}`}
                  footer={navRow}
                  hint={`Tap a flower to add it. Pick ${MIN_FLOWERS} to ${MAX_FLOWERS} (${data.flowers.length}/${MAX_FLOWERS}).`}
                >
                  {data.flowers.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <p className="text-sm text-rose-900/70">
                        In your bouquet: tap one to change it{selected !== null ? ", tap it again when done" : ""}.
                      </p>
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                        {data.flowers.map((f, i) => (
                          <Tile
                            key={i}
                            label={`${i + 1}`}
                            ariaLabel={`Select flower ${i + 1}`}
                            active={selected === i}
                            onClick={() => {
                              setSelected(selected === i ? null : i);
                              setPickType(f.type);
                            }}
                          >
                            <FlowerThumb type={f.type} color={f.color} />
                          </Tile>
                        ))}
                      </div>
                      {selected !== null && (
                        <Button3D size="sm" variant="white" className="self-start" onClick={() => removeFlower(selected)}>
                          Remove flower {selected + 1}
                        </Button3D>
                      )}
                    </div>
                  )}
                  <div className="grid gap-5 md:grid-cols-[2fr_3fr] md:items-start md:gap-8">
                  <div>
                    <p className="mb-2 text-sm text-rose-900/70">1. Pick a flower</p>
                    <div className="grid grid-cols-4 gap-2 md:grid-cols-2 md:gap-2.5 2xl:gap-4">
                      {FLOWER_TYPES.map((ft) => (
                        <CountTile
                          key={ft.id}
                          label={ft.label}
                          active={pickType === ft.id}
                          count={flowerCount(ft.id)}
                          onClick={() => setPickType(ft.id)}
                        >
                          <FlowerThumb type={ft.id} color={FLOWER_COLORS[ft.id][0]} />
                        </CountTile>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-sm text-rose-900/70">
                      {selected !== null
                        ? `2. Tap a color to change flower ${selected + 1}. It stays in the same spot.`
                        : pickType
                          ? "2. Tap a color to add it. Tap − to remove one."
                          : "Pick a flower above to see its colors."}
                    </p>
                    {pickType && (
                      <div className="grid grid-cols-3 gap-2.5 2xl:gap-4">
                        {FLOWER_COLORS[pickType].map((c) => {
                          const name = `${FLOWER_COLOR_NAMES[c] || ""} ${FLOWER_TYPES.find((f) => f.id === pickType).label}`.trim();
                          return (
                            <CountTile
                              key={c}
                              label={name}
                              ariaLabel={selected === null ? `Add ${name}` : `Change flower ${selected + 1} to ${name}`}
                              count={flowerCount(pickType, c)}
                              onClick={() => (selected === null ? addFlower(pickType, c) : changeFlower(selected, pickType, c))}
                              onMinus={() => removeOne(pickType, c)}
                            >
                              <FlowerThumb type={pickType} color={c} />
                            </CountTile>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  </div>
                </Section>

                <Section title="Fillers" className={`lg:col-span-2 ${part === 2 ? "" : "hidden"}`} footer={navRow} hint="Tap to add or remove.">
                  <div className="grid grid-cols-3 gap-2.5 md:grid-cols-5 2xl:gap-4">
                    {FILLER_TYPES.map((f) => (
                      <Tile key={f.id} label={f.label} active={fillerIds.includes(f.id)} onClick={() => toggleFiller(f.id)}>
                        <FillerThumb id={f.id} />
                      </Tile>
                    ))}
                  </div>
                </Section>

                <Section title="Wrapper" className={`lg:col-span-2 ${part === 0 ? "" : "hidden"}`} footer={navRow}>
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <p className="text-sm text-rose-900/70">1. Pick a style</p>
                      <div className={TILE_GRID_SM}>
                        {WRAPPER_STYLES.map((s) => (
                          <Tile
                            key={s.id}
                            label={s.label}
                            ratio="aspect-[15/16]"
                            active={wrapperPicked && (data.wrapperStyle || "layered") === s.id}
                            onClick={() => {
                              setWrapperPicked(true);
                              set({ wrapperStyle: s.id });
                            }}
                          >
                            <WrapperThumb wrapper={data.wrapper} style={s.id} />
                          </Tile>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="text-sm text-rose-900/70">{wrapperPicked ? "2. Pick a color" : "Pick a style above to see its colors."}</p>
                      {wrapperPicked && (
                        <div className={TILE_GRID_SM}>
                          {WRAPPERS.map((w) => (
                            <Tile
                              key={w.id}
                              label={w.label}
                              ratio="aspect-[15/16]"
                              active={data.wrapper === w.id}
                              onClick={() => set({ wrapper: w.id })}
                            >
                              <WrapperThumb wrapper={w.id} style={data.wrapperStyle || "layered"} />
                            </Tile>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Section>

                <Section title="Ribbon" className={`lg:col-span-2 ${part === 3 ? "" : "hidden"}`} footer={navRow}>
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <p className="text-sm text-rose-900/70">Style</p>
                      <div className={TILE_GRID_SM}>
                        {RIBBON_STYLES.map((s) => (
                          <Tile
                            key={s.id}
                            label={s.label}
                            ratio="aspect-[29/24]"
                            bg={RIBBON_LIGHT.includes(data.ribbon) ? RIBBON_TILE_DARK : undefined}
                            active={(data.ribbonStyle || "satin") === s.id}
                            onClick={() => set({ ribbonStyle: s.id })}
                          >
                            <RibbonThumb color={data.ribbon} style={s.id} />
                          </Tile>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="text-sm text-rose-900/70">Color</p>
                      <div className={TILE_GRID_SM}>
                        {RIBBONS.map((c) => (
                          <Tile
                            key={c}
                            label={RIBBON_NAMES[c] || "Ribbon"}
                            ratio="aspect-[29/24]"
                            bg={RIBBON_LIGHT.includes(c) ? RIBBON_TILE_DARK : undefined}
                            active={data.ribbon === c}
                            onClick={() => set({ ribbon: c })}
                          >
                            <RibbonThumb color={c} style={data.ribbonStyle || "satin"} />
                          </Tile>
                        ))}
                      </div>
                    </div>
                  </div>
                </Section>

                <Section title="Extras" className={`lg:col-span-2 ${part === 4 ? "" : "hidden"}`} footer={navRow}>
                  <p className="text-sm text-rose-900/70">Beside the bouquet</p>
                  <div className="flex flex-wrap gap-2">
                    {[["none", "None"], ["teddy", "Teddy bear"], ["cat", "Cat"], ["otter", "Otter"], ["bunny", "Bunny"], ["duckling", "Duckling"], ["corgi", "Corgi"], ["capybara", "Capybara"]].map(([id, label]) => (
                      <Chip key={id} active={(data.extra || "none") === id} onClick={() => set({ extra: id })}>
                        {label}
                      </Chip>
                    ))}
                  </div>
                </Section>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="font-[family-name:var(--font-brush)] text-3xl text-rose-600">Your letter</h2>
              <Section title="Letter" hint="Write this yourself. Straight from the heart." footer={navRow}>
              <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
              <div className="flex flex-col gap-1">
              <textarea
                value={data.letter}
                onChange={(e) => set({ letter: e.target.value })}
                rows={8}
                maxLength={1500}
                placeholder="My love,..."
                className="field font-[family-name:var(--font-letter)] text-3xl leading-normal"
              />
              <span className="text-right text-xs text-rose-900/60">{data.letter.length}/1500</span>
              </div>
              <div className="flex flex-col gap-4">
              <Section bare title="Photos" hint={`Optional. Up to ${MAX_PHOTOS} photos (${photos.length}/${MAX_PHOTOS}). They are shrunk on your phone before upload.`}>
                {photos.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {photos.map((src, i) => (
                      <div key={src} className="relative aspect-[4/5] overflow-hidden rounded-lg ring-1 ring-rose-200">
                        <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                        <button
                          onClick={() => removePhoto(i)}
                          aria-label={`Remove photo ${i + 1}`}
                          className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-sm font-bold text-rose-700 shadow"
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {/* Always shown. While uploading it turns green with a progress bar inside; with MAX_PHOTOS photos it is disabled. */}
                {(() => {
                  const full = photos.length >= MAX_PHOTOS;
                  return (
                    <label
                      aria-disabled={full && !uploading ? "true" : undefined}
                      className={`btn3d btn3d-white relative min-w-[11.5rem] self-start overflow-hidden ${
                        full || uploading ? "pointer-events-none" : "cursor-pointer"
                      }`}
                      style={
                        uploading
                          ? { "--face": "#ecfdf5", "--face-hi": "#ecfdf5", "--lip": "#6ee7b7", "--glow": "rgba(16,185,129,0.35)", "--ink": "#064e3b" }
                          : undefined
                      }
                    >
                      {uploading && (
                        <span
                          role="progressbar"
                          aria-label="Uploading photos"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={uploadPct}
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: `${uploadPct}%`,
                            background: "linear-gradient(180deg, #6ee7b7, #34d399)",
                            transition: "width 300ms ease-out",
                          }}
                        />
                      )}
                      <span className="inline-flex items-center gap-2">
                        {uploading ? (
                          <>
                            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Uploading… {uploadPct}%
                          </>
                        ) : (
                          <>
                            <Camera size={18} aria-hidden="true" /> Add photos
                          </>
                        )}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploading || full}
                        onChange={(e) => {
                          addPhotos(e.target.files);
                          e.target.value = "";
                        }}
                        className="sr-only"
                      />
                    </label>
                  );
                })()}
                {photoError && (
                  <p role="alert" className="text-sm text-red-700">
                    {photoError}
                  </p>
                )}
              </Section>
              <Section bare title="Voice message" hint="Optional. Say it in your own voice (up to 1 minute), or upload an audio file.">
                <VoiceRecorder value={data.voice || ""} onChange={(url) => set({ voice: url })} />
              </Section>
              </div>
              </div>
              <p className="text-xs leading-relaxed text-rose-900/70">
                By adding photos or a voice message, you confirm you may share them and that the people in them are okay with it. Anyone
                with your link can see them. Read our{" "}
                <Link href="/terms" target="_blank" className="font-medium underline">
                  Terms of Use
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank" className="font-medium underline">
                  Privacy Policy
                </Link>
                .
              </p>
              </Section>
            </>

          )}

          {step === 2 && (
            <>
              <h2 className="font-[family-name:var(--font-brush)] text-3xl text-rose-600">Who is it for?</h2>
              <Section title="Names" className="w-full max-w-4xl" footer={navRow}>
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
              <h2 className="font-[family-name:var(--font-brush)] text-3xl text-rose-600">Choose the look</h2>

              <Section footer={navRow}>
              <div className="grid gap-6 2xl:grid-cols-[3fr_2fr] 2xl:items-start">
              <Section bare title="Envelope" hint="Sealed with wax. Pick a pattern or a plain color.">
                <div className="grid grid-cols-3 gap-2 2xl:gap-3">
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

              <Section bare title="Scene background" hint="Shown behind the bouquet.">
                <div className="grid grid-cols-4 gap-2 2xl:grid-cols-2 2xl:gap-3">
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
                      <div className="aspect-[3/5] w-full 2xl:aspect-[5/4]">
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
              </div>
              </Section>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="font-[family-name:var(--font-brush)] text-3xl text-rose-600">Background music</h2>
              <Section hint="Tap a song to preview it. It plays for them after they open the gift." footer={navRow}>
              <div className="grid gap-4 md:grid-cols-2">
                {MUSIC.filter((m) => m.id === "none").map((m) => (
                  <Button3D
                    key={m.id}
                    variant={data.music === m.id ? "pink" : "white"}
                    onClick={() => pickMusic(m)}
                    aria-pressed={data.music === m.id}
                    className="w-full !justify-start !whitespace-normal !text-left md:col-span-2"
                  >
                    <span className="inline-flex items-center gap-2">
                      <VolumeX size={16} className="shrink-0" aria-hidden="true" />
                      {m.label}
                    </span>
                  </Button3D>
                ))}
                {MUSIC_GROUPS.map((g) => (
                  <div key={g.id} className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-rose-900/60">{g.label}</h3>
                    {MUSIC.filter((m) => m.group === g.id).map((m) => (
                      <Button3D
                        key={m.id}
                        variant={data.music === m.id ? "pink" : "white"}
                        onClick={() => pickMusic(m)}
                        aria-pressed={data.music === m.id}
                        className="w-full !justify-start !whitespace-normal !text-left"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Music size={16} className="shrink-0" aria-hidden="true" />
                          {m.label}
                        </span>
                      </Button3D>
                    ))}
                  </div>
                ))}
              </div>
              </Section>
            </>
          )}

          {step === LAST && (
            <>
              <h2 className="font-[family-name:var(--font-brush)] text-3xl text-rose-600">Preview and send</h2>
              <Section footer={navRow}>
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="flex items-center justify-center rounded-2xl bg-gradient-to-b from-rose-50 to-pink-100 p-6 ring-1 ring-rose-100 md:min-h-[22rem]">
                    <div className="float-y w-full max-w-sm">
                      <svg viewBox="-160 -110 320 220" className="w-full drop-shadow-xl" role="img" aria-label={`${envDef.label} envelope`}>
                        <Envelope color={envColor} variant={envDef.id} pattern={envDef.id !== "plain"} id="env-send" open={0} />
                      </svg>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col items-center gap-3 rounded-2xl bg-gradient-to-b from-rose-50 to-pink-100 p-4 shadow-sm ring-1 ring-rose-200">
                      <div className="rounded-3xl bg-white p-2.5 shadow-[0_10px_28px_-8px_rgba(190,18,60,0.45)] ring-1 ring-rose-200">
                        {qrMarkup ? (
                          <div
                            className="h-48 w-48 overflow-hidden rounded-2xl [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
                            dangerouslySetInnerHTML={{ __html: qrMarkup }}
                          />
                        ) : link && qrLogo !== undefined ? (
                          <div className="flex h-48 w-48 items-center justify-center p-4 text-center text-sm text-rose-900/70">
                            This link is too long for a QR code. Use Copy link instead.
                          </div>
                        ) : (
                          <div className="flex h-48 w-48 items-center justify-center gap-2 text-sm text-rose-900/70">
                            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Saving your bouquet…
                          </div>
                        )}
                      </div>
                      <p className="text-center text-xs text-rose-900/70">Scan with a phone camera to open the gift</p>
                      {link && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-700 underline underline-offset-4 hover:text-rose-900"
                        >
                          Open as recipient <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {canShare && (
                        <Button3D className="col-span-2" onClick={shareLink} disabled={!link}>
                          <span className="inline-flex items-center justify-center gap-2">
                            <Share2 size={18} aria-hidden="true" /> Share
                          </span>
                        </Button3D>
                      )}
                      <Button3D className="col-span-2" size="sm" variant={canShare ? "white" : undefined} onClick={copyLink} disabled={!link}>
                        <span className="inline-flex items-center justify-center gap-2">
                          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                          {copied ? "Copied" : "Copy link"}
                        </span>
                      </Button3D>
                    </div>

                    {data.email && (
                      <div className="flex flex-col gap-2 border-t border-rose-100 pt-3">
                        <p className="text-sm text-rose-900/70">
                          Or email it to <span className="font-semibold text-rose-900">{data.email}</span>
                        </p>
                        <div className="flex flex-wrap gap-3">
                          {savedId && (
                            <Button3D
                              size="sm"
                              variant="white"
                              onClick={sendEmail}
                              disabled={mailState === "sending" || mailState === "sent"}
                            >
                              <span className="inline-flex items-center gap-2">
                                <Mail size={16} aria-hidden="true" />
                                {mailState === "sending" ? "Sending…" : mailState === "sent" ? "Email sent" : "Send email"}
                              </span>
                            </Button3D>
                          )}
                          {link && (
                            <Button3D size="sm" variant="white" href={mailto}>
                              Open in mail app
                            </Button3D>
                          )}
                        </div>
                        {mailState === "sent" && <p className="text-sm text-rose-900/80">Sent. They can open the gift from the email.</p>}
                        {mailError && (
                          <p role="alert" className="text-sm text-red-700">
                            {mailError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <p className="mt-1 flex items-start gap-2 text-xs text-rose-900/70">
                  {saving ? (
                    <LoaderCircle size={14} className="mt-px shrink-0 animate-spin" aria-hidden="true" />
                  ) : link.includes("/view?d=") ? (
                    <Info size={14} className="mt-px shrink-0" aria-hidden="true" />
                  ) : (
                    <CircleCheck size={14} className="mt-px shrink-0 text-emerald-600" aria-hidden="true" />
                  )}
                  <span>
                    {saving
                      ? "Saving your bouquet online…"
                      : link.includes("/view?d=")
                        ? "Could not save online, so this longer link carries the bouquet itself. It still works."
                        : "Your bouquet is saved online, so this short link is all you need to share."}
                  </span>
                </p>
                {qrMarkup && <GiftCard bouquet={data} fillers={fillerIds} qrMarkup={qrMarkup} onSaveQr={downloadQr} />}
              </Section>
            </>
          )}
        </motion.div>
        </section>
      </div>
    </main>
  );
}
