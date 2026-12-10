"use client";
import { memo, useId } from "react";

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
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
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
  const headOrder = [...items].sort((a, b) => a.slot.y - b.slot.y);
  const Animal = ANIMALS[extra];
  const wide = !!Animal;
  const W = wide ? 345 : 300;
  const H = 400;
  const viewBox = crop || `0 0 ${W} ${H}`;

  const defs = (
    <defs>
      <WrapperDefs uid={uid} wrapper={wrapper} />
    </defs>
  );

  // wrapper back + fillers + every stem with its leaves (everything that sits UNDER the flower heads)
  const back = (
    <>
      {showWrapper && <WrapperBack wrapper={wrapper} style={wrapperStyle} />}

      {fillerIds.length > 0 && (
        <g transform={fillerFit}>
          {has("babysbreath") && [
            { x: 146, r: -38, s: 0.52, seed: 1 },
            { x: 154, r: 36, s: 0.52, seed: 2 },
            { x: 150, r: -6, s: 0.46, seed: 3 },
          ].map((b, i) => (
            <g key={`bb${i}`} transform={`translate(${b.x} 262) rotate(${b.r}) scale(${b.s})`}>
              <BabysBreathSprig seed={b.seed} />
            </g>
          ))}
          {has("eucalyptus") && [
            { x: 142, r: -20, s: 0.44, flip: true, seed: 1 },
            { x: 158, r: 22, s: 0.44, flip: false, seed: 2 },
          ].map((e, i) => (
            <g key={`eu${i}`} transform={`translate(${e.x} 268) rotate(${e.r}) scale(${e.s})`}>
              <Eucalyptus seed={e.seed} flip={e.flip} />
            </g>
          ))}
          {has("lavender") && [
            { x: 142, r: -46, s: 0.5, flip: true, seed: 1 },
            { x: 158, r: 48, s: 0.5, flip: false, seed: 2 },
          ].map((l, i) => (
            <g key={`lv${i}`} transform={`translate(${l.x} 272) rotate(${l.r}) scale(${l.s})`}>
              <Lavender seed={l.seed} flip={l.flip} />
            </g>
          ))}
          {has("carnation") && [
            { r: -27, s: 0.45, c: "#f7a0b6" },
            { r: 29, s: 0.43, c: "#ffd0da" },
          ].map((f, i) => (
            <g key={`cn${i}`} transform={`translate(150 300) rotate(${f.r}) scale(${f.s})`}>
              <Carnation color={f.c} />
            </g>
          ))}
          {has("pinklily") && [
            { x: 142, r: -40, s: 0.44, flip: true, seed: 1 },
            { x: 158, r: 42, s: 0.44, flip: false, seed: 2 },
          ].map((l, i) => (
            <g key={`pl${i}`} transform={`translate(${l.x} 246) rotate(${l.r}) scale(${l.s})`}>
              <PinkLily seed={l.seed} flip={l.flip} />
            </g>
          ))}
        </g>
      )}

      {/* every stem + its leaves first, then every head on top */}
      {items.map((it) => (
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
      ))}
    </>
  );

  const head = (it) => (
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

  // Static bouquet (/create, /lab): one plain SVG.
  if (!animate) {
    return (
      <svg viewBox={viewBox} className={className} role="img" aria-label="Bouquet">
        {defs}
        {back}
        {headOrder.map((it) => (
          <g key={`h${it.i}`}>{head(it)}</g>
        ))}
        {front}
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
      {headOrder.map((it) => (
        <div
          key={`h${it.i}`}
          className="bloom-head pointer-events-none absolute inset-0"
          style={{
            transformOrigin: `${(it.slot.x / W) * 100}% ${(it.slot.y / H) * 100}%`,
            "--bloom-delay": `${(0.4 + it.i * 0.18).toFixed(2)}s`,
          }}
        >
          <svg viewBox={viewBox} className={layer} aria-hidden="true">
            {head(it)}
          </svg>
        </div>
      ))}
      <svg viewBox={viewBox} className={layer} aria-hidden="true">
        {front}
      </svg>
    </div>
  );
}

// Memoized: the /view page re-renders on every step of the opening animation, and rebuilding hundreds of SVG nodes each time caused the hitches.
export default memo(Bouquet);
