"use client";
import { memo, useEffect, useId, useMemo, useState } from "react";

import FullFlower from "@/components/flowers/FullFlower";
import { BabysBreathSprig } from "@/components/flowers/BabysBreath";
import Carnation from "@/components/flowers/Carnation";
import Eucalyptus from "@/components/flowers/Eucalyptus";
import Lavender from "@/components/flowers/Lavender";
import PinkLily from "@/components/flowers/PinkLily";
import Teddy from "@/components/Teddy";
import Cat from "@/components/Cat";
import Bear from "@/components/Bear";
import Otter from "@/components/Otter";
import { HeartSticker } from "@/components/Hearts";
import { WrapperDefs, WrapperBack, WrapperFront, Bow } from "@/components/Wrapper";

// The real bouquet (Phase 7): every flower = head + its own natural stem + its own leaves (FullFlower),
// all stems end at one gather point under the bow, inside the chosen wrapper, with fillers behind,
// optional heart stickers and an animal beside it. Canvas 300x400 (345 wide when an animal sits beside it).
// Flower slots follow the arrangement approved in /lab "Bouquet preview" (first flower = center top).
// x, y = head center. tilt = lean in degrees. view = facing.
const SLOTS = [
  { x: 150, y: 114, tilt: 0, view: "front" },
  { x: 98, y: 152, tilt: -16, view: "left" },
  { x: 202, y: 146, tilt: 16, view: "right" },
  { x: 150, y: 200, tilt: 0, view: "front" },
  { x: 58, y: 196, tilt: -34, view: "left" },
  { x: 242, y: 190, tilt: 34, view: "right" },
  { x: 200, y: 226, tilt: 10, view: "front" },
];
export const MAX_SLOTS = SLOTS.length;

// Boat and pleated wrappers have a lower rim: flowers move down, fillers shrink toward the gather point.
const SLOT_FIT = {
  boat: { dyTop: 38, dyBottom: 22, sx: 0.95 },
  pleated: { dyTop: 42, dyBottom: 24, sx: 0.78 },
};
const FILLER_FIT = { boat: 0.74, pleated: 0.68 };
const SLOT_TOP = 114;
const SLOT_SPAN = 112;
function fitSlot(slot, style) {
  const f = SLOT_FIT[style];
  if (!f) return slot;
  const t = (slot.y - SLOT_TOP) / SLOT_SPAN;
  return {
    ...slot,
    x: 150 + (slot.x - 150) * f.sx,
    y: slot.y + f.dyTop + (f.dyBottom - f.dyTop) * t,
  };
}

const VARIANTS = ["gentle", "s", "right", "left"];
const GATHER = [150, 305];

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
// So it is built in LAST_STAGE small steps, one per frame (wrapper, small fillers, baby's breath, each lavender, stems, heads, front).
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

    // fillers (sit behind the flowers), split in parts so they can be built one after the other
    const fl = {
      bb: has("babysbreath")
        ? [
            { x: 146, r: -38, s: 0.52, seed: 1 },
            { x: 154, r: 36, s: 0.52, seed: 2 },
            { x: 150, r: -6, s: 0.46, seed: 3 },
          ].map((s, i) => (
            <g key={`bb${i}`} transform={`translate(${s.x} 262) rotate(${s.r}) scale(${s.s})`}>
              <BabysBreathSprig seed={s.seed} />
            </g>
          ))
        : null,
      eu: has("eucalyptus")
        ? [
            { x: 142, r: -20, s: 0.44, flip: true, seed: 1 },
            { x: 158, r: 22, s: 0.44, flip: false, seed: 2 },
          ].map((e, i) => (
            <g key={`eu${i}`} transform={`translate(${e.x} 268) rotate(${e.r}) scale(${e.s})`}>
              <Eucalyptus seed={e.seed} flip={e.flip} />
            </g>
          ))
        : null,
      lv: has("lavender")
        ? [
            { x: 142, r: -46, s: 0.5, flip: true, seed: 1 },
            { x: 158, r: 48, s: 0.5, flip: false, seed: 2 },
          ].map((l, i) => (
            <g key={`lv${i}`} transform={`translate(${l.x} 272) rotate(${l.r}) scale(${l.s})`}>
              <Lavender seed={l.seed} flip={l.flip} />
            </g>
          ))
        : [],
      cn: has("carnation")
        ? [
            { r: -27, s: 0.45, c: "#f7a0b6" },
            { r: 29, s: 0.43, c: "#ffd0da" },
          ].map((f, i) => (
            <g key={`cn${i}`} transform={`translate(150 300) rotate(${f.r}) scale(${f.s})`}>
              <Carnation color={f.c} />
            </g>
          ))
        : null,
      pl: has("pinklily")
        ? [
            { x: 142, r: -40, s: 0.44, flip: true, seed: 1 },
            { x: 158, r: 42, s: 0.44, flip: false, seed: 2 },
          ].map((l, i) => (
            <g key={`pl${i}`} transform={`translate(${l.x} 246) rotate(${l.r}) scale(${l.s})`}>
              <PinkLily seed={l.seed} flip={l.flip} />
            </g>
          ))
        : null,
    };

    // every stem + its leaves (under the flower heads)
    const stems = items.map((it) => (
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
    ));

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
          {on(3) && fl.lv[0]}
          {on(4) && fl.lv[1]}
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
