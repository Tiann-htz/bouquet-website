"use client";
import { memo, useEffect, useId, useMemo, useState } from "react";

import FullFlower from "@/components/flowers/FullFlower";
import { FILLER_IMAGES } from "@/lib/fillerImages";
import Teddy from "@/components/Teddy";
import Cat from "@/components/Cat";
import Bear from "@/components/Bear";
import Otter from "@/components/Otter";
import { HeartSticker } from "@/components/Hearts";
import { WrapperDefs, WrapperBack, WrapperFront, Bow } from "@/components/Wrapper";
import { SLOTS, fitSlot, fitKey, VARIANTS, GATHER } from "@/lib/bouquetSlots";
import { ROSE_STEMS } from "@/lib/roseStemImages";

// The real bouquet (Phase 7): every flower = head + its own natural stem + its own leaves (FullFlower),
// all stems end at one gather point under the bow, inside the chosen wrapper, with fillers behind,
// optional heart stickers and an animal beside it. Canvas 300x400 (345 wide when an animal sits beside it).
// Slot numbers (SLOTS, fitSlot, VARIANTS, GATHER) live in lib/bouquetSlots.js so the stem-image export uses the very same ones.
export const MAX_SLOTS = SLOTS.length;
const FILLER_FIT = { boat: 0.74, pleated: 0.68 };

const ANIMALS = { teddy: Teddy, cat: Cat, bear: Bear, otter: Otter };
export const EXTRAS = ["none", "teddy", "cat", "bear", "otter"];

export const FILLER_TYPES = [
  { id: "babysbreath", label: "Baby's Breath" },
  { id: "eucalyptus", label: "Eucalyptus" },
  { id: "lavender", label: "Lavender" },
  { id: "carnation", label: "Carnation" },
  { id: "pinklily", label: "Pink Lily" },
];

const HEARTS = [
  { x: 108, y: 292, s: 0.3, c: "#e11d48", r: -14 },
  { x: 196, y: 280, s: 0.38, c: "#f472b6", r: 12 },
  { x: 184, y: 334, s: 0.28, c: "#fb7185", r: 8 },
];

// Progressive build (the /view page): the bouquet is ~16,000 SVG nodes, and creating them in ONE go froze a mid phone for ~2 s right after the tap.
// So it is built in LAST_STAGE small steps, one per frame (wrapper, filler images, stems, heads, front).
// Every element is created once (useMemo), so a new step only adds the new part; React skips what is already there. The look is identical.
const LAST_STAGE = 8;

function Bouquet({
  flowers = [],
  wrapper = "kraft",
  wrapperStyle = "layered",
  ribbon = "#be123c",
  ribbonStyle = "satin",
  extra = "none",
  hearts = false,
  fillers = true,
  animate = false,
  play = true, // animated bouquet only: false = heads stay hidden, true = the bloom starts
  className = "",
  showWrapper = true, // false = no wrapper paper (used by the picker thumbnails in /create)
  showBow = true, // false = no ribbon bow
  crop = null, // optional viewBox string to zoom into one part (picker thumbnails)
  progressive = false, // true = build it step by step (see above); onBuilt() is called when the last step is on screen
  onBuilt,
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [stage, setStage] = useState(progressive ? 0 : LAST_STAGE);
  useEffect(() => {
    if (!progressive) return;
    if (stage >= LAST_STAGE) {
      onBuilt?.();
      return;
    }
    let t;
    // one frame between the steps, so taps and the envelope animation keep getting their turn
    const raf = requestAnimationFrame(() => {
      t = setTimeout(() => setStage((s) => s + 1), 0);
    });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [stage, progressive, onBuilt]);
  const on = (k) => stage >= k;

  const b = useMemo(() => {
    // fillers: true = all five (default), or an array of FILLER_TYPES ids, or false/[] = none
    const fillerIds = fillers === true ? FILLER_TYPES.map((f) => f.id) : Array.isArray(fillers) ? fillers : [];
    const has = (id) => fillerIds.includes(id);
    const fk = showWrapper ? FILLER_FIT[wrapperStyle] : null;
    const fillerFit = fk ? `translate(150 290) scale(${fk}) translate(-150 -290)` : undefined;
    const items = flowers.slice(0, SLOTS.length).map((f, i) => ({
      ...f,
      i,
      slot: showWrapper ? fitSlot(SLOTS[i], wrapperStyle) : SLOTS[i],
      seed: i * 3 + 1,
      variant: VARIANTS[i % VARIANTS.length],
    }));
    const headOrder = [...items].sort((a, c) => a.slot.y - c.slot.y);
    const Animal = ANIMALS[extra];
    const W = Animal ? 345 : 300;
    const H = 400;

    const defs = (
      <defs>
        <WrapperDefs uid={uid} wrapper={wrapper} />
      </defs>
    );

    const wrapperBack = showWrapper ? <WrapperBack wrapper={wrapper} style={wrapperStyle} /> : null;

    // fillers (sit behind the flowers): each type is ONE transparent PNG made from the old SVG by scripts/export-fillers.mjs
    // (positions are in lib/fillerImages.js). They are ~85% of the old SVG nodes, so this is what keeps phones from lagging.
    const img = (id) =>
      has(id) ? (
        <image
          key={id}
          href={FILLER_IMAGES[id].src}
          x={FILLER_IMAGES[id].x}
          y={FILLER_IMAGES[id].y}
          width={FILLER_IMAGES[id].w}
          height={FILLER_IMAGES[id].h}
          decoding="async"
        />
      ) : null;
    const fl = { bb: img("babysbreath"), eu: img("eucalyptus"), lv: img("lavender"), cn: img("carnation"), pl: img("pinklily") };

    // every stem + its leaves (under the flower heads).
    // A ROSE stem is ~674 SVG nodes (its leaves are the heaviest part), so it is one transparent image made from that same SVG by
    // scripts/export-stems.mjs (lib/roseStemImages.js, one per slot and wrapper fit). The stem colour is fixed, so the flower colour does not matter.
    // Any stem without an image (other flower types, or a key missing from the list) is still drawn as the live SVG, so nothing goes missing.
    const fit = fitKey(wrapperStyle, showWrapper);
    const stems = items.map((it) => {
      const si = it.type === "rose" ? ROSE_STEMS[`${fit}-${it.i}`] : null;
      if (si) return <image key={`s${it.i}`} href={si.src} x={si.x} y={si.y} width={si.w} height={si.h} decoding="async" />;
      return (
        <FullFlower
          key={`s${it.i}`}
          type={it.type}
          color={it.color}
          id={`${uid}s${it.i}`}
          head={[it.slot.x, it.slot.y]}
          gather={GATHER}
          tilt={it.slot.tilt}
          seed={it.seed}
          variant={it.variant}
          parts="stem"
        />
      );
    });

    const headEls = {};
    for (const it of items) {
      headEls[it.i] = (
        <FullFlower
          type={it.type}
          color={it.color}
          id={`${uid}h${it.i}`}
          head={[it.slot.x, it.slot.y]}
          gather={GATHER}
          tilt={it.slot.tilt}
          seed={it.seed}
          variant={it.variant}
          view={it.slot.view}
          parts="head"
        />
      );
    }

    // wrapper front + bow + hearts + animal (everything that sits OVER the flower heads)
    const front = (
      <>
        {showWrapper && <WrapperFront uid={uid} wrapper={wrapper} style={wrapperStyle} />}
        {showBow && <Bow uid={uid} ribbon={ribbon} style={ribbonStyle} />}

        {hearts &&
          HEARTS.map((h, i) => (
            <g key={`hs${i}`} transform={`translate(${h.x} ${h.y}) rotate(${h.r})`}>
              <HeartSticker color={h.c} size={h.s} />
            </g>
          ))}

        {Animal && (
          <g transform="translate(278 368) scale(0.5)">
            <Animal heart />
          </g>
        )}
      </>
    );

    return { W, H, defs, wrapperBack, hasFillers: fillerIds.length > 0, fillerFit, fl, stems, headOrder, headEls, front };
  }, [flowers, wrapper, wrapperStyle, ribbon, ribbonStyle, extra, hearts, fillers, showWrapper, showBow, uid]);

  const { W, H, defs, wrapperBack, hasFillers, fillerFit, fl, stems, headOrder, headEls, front } = b;
  const viewBox = crop || `0 0 ${W} ${H}`;

  // wrapper back + fillers + stems: all of it sits UNDER the flower heads
  const back = (
    <>
      {on(1) && wrapperBack}
      {hasFillers && (
        <g transform={fillerFit}>
          {on(2) && fl.bb}
          {on(1) && fl.eu}
          {on(3) && fl.lv}
          {on(1) && fl.cn}
          {on(1) && fl.pl}
        </g>
      )}
      {stems.map((el, i) => (on(i < 4 ? 5 : 6) ? el : null))}
    </>
  );

  // Static bouquet (/create, /lab, and the lightest tier): one plain SVG.
  if (!animate) {
    return (
      <svg viewBox={viewBox} className={className} role="img" aria-label="Bouquet">
        {defs}
        {back}
        {on(7) &&
          headOrder.map((it) => (
            <g key={`h${it.i}`}>{headEls[it.i]}</g>
          ))}
        {on(8) && front}
      </svg>
    );
  }

  // Animated bouquet (/view, landing): the same drawing split into stacked layers. Every flower head is
  // its own layer, so the bloom only moves a ready-made layer (cheap) instead of repainting the whole
  // bouquet on every frame, which made phones lag. Back layer < heads < front layer, same order as above.
  const layer = "pointer-events-none absolute inset-0 h-full w-full";
  return (
    <div className={`relative ${play ? "bloom-play" : ""} ${className}`} role="img" aria-label="Bouquet">
      <svg viewBox={viewBox} className="block h-auto w-full" aria-hidden="true">
        {defs}
        {back}
      </svg>
      {/* The bloom is plain CSS (see .bloom-head in globals.css): it runs on the compositor and starts only when `play` is true,
          so the whole bouquet can be mounted (and painted) BEFORE the animation starts. */}
      {on(7) &&
        headOrder.map((it) => (
          <div
            key={`h${it.i}`}
            className="bloom-head pointer-events-none absolute inset-0"
            style={{
              transformOrigin: `${(it.slot.x / W) * 100}% ${(it.slot.y / H) * 100}%`,
              "--bloom-delay": `${(0.4 + it.i * 0.18).toFixed(2)}s`,
            }}
          >
            <svg viewBox={viewBox} className={layer} aria-hidden="true">
              {headEls[it.i]}
            </svg>
          </div>
        ))}
      <svg viewBox={viewBox} className={layer} aria-hidden="true">
        {on(8) && front}
      </svg>
    </div>
  );
}

// Memoized: the /view page re-renders on every step of the opening animation, and rebuilding hundreds of SVG nodes each time caused the hitches.
export default memo(Bouquet);
