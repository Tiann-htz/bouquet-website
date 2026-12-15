"use client";
import { useId, useMemo } from "react";
import ClientBouquet from "@/components/ClientBouquet";
import { Bow } from "@/components/Wrapper";
import { BabysBreathSprig } from "@/components/flowers/BabysBreath";
import Carnation from "@/components/flowers/Carnation";
import Eucalyptus from "@/components/flowers/Eucalyptus";
import Lavender from "@/components/flowers/Lavender";
import PinkLily from "@/components/flowers/PinkLily";
import { thumbSrc } from "@/lib/thumbImages";

// Picture thumbnails for the /create pickers. Each one is the REAL part, drawn with the same SVG code as the bouquet,
// so what the person taps is exactly what they get. They only zoom in (crop) on one part of the 300x400 bouquet canvas.
//
// Flower, filler and wrapper thumbnails are heavy as SVG (a lavender sprig alone is ~2,700 nodes, and all the tiles stay in the page even
// while hidden), so each one is a small WebP made from that same SVG by scripts/export-thumbs.mjs (list in lib/thumbImages.js).
// If a thumbnail is not in that list (a new color, style or filler), it is still drawn as the live SVG, so nothing ever goes missing.
// Ribbon thumbnails are tiny (30-55 nodes), so they stay SVG.

const NO_FLOWERS = [];

function ThumbImage({ src }) {
  // lazy: tiles in a hidden step (display: none) only load when that step is shown
  return <img src={src} alt="" aria-hidden="true" draggable={false} loading="lazy" decoding="async" className="h-full w-full object-contain" />;
}

const hexKey = (color) => String(color).replace("#", "").toLowerCase();

// one flower head with a short piece of its stem
export function FlowerThumb({ type, color }) {
  const src = thumbSrc("flower", `${type}-${hexKey(color)}`);
  return src ? <ThumbImage src={src} /> : <FlowerThumbSvg type={type} color={color} />;
}

function FlowerThumbSvg({ type, color }) {
  const flowers = useMemo(() => [{ type, color }], [type, color]);
  return <ClientBouquet flowers={flowers} fillers={false} showWrapper={false} showBow={false} crop="75 50 150 150" className="h-full w-full" />;
}

// one filler on its own: a single sprig (not the mirrored pair used in the bouquet), zoomed to fit its own size.
// viewBox = the sprig's measured box plus a little padding (fixed numbers, because the picker tiles can be hidden when they mount).
// (app/api/dev-thumb-svg/route.js has a copy of these boxes for the export. Keep them the same.)
const FILLER_PARTS = {
  babysbreath: { box: "-188.3 -355.5 376 376", draw: () => <BabysBreathSprig seed={1} /> },
  eucalyptus: { box: "-150 -377.2 395.5 395.5", draw: () => <Eucalyptus seed={2} flip={false} /> },
  lavender: { box: "-210.1 -370.8 413 413", draw: () => <Lavender seed={2} flip={false} /> },
  carnation: { box: "-200.3 -386.3 405.5 405.5", draw: () => <Carnation color="#f7a0b6" /> },
  pinklily: { box: "-199.4 -380.7 399.2 399.2", draw: () => <PinkLily seed={2} flip={false} /> },
};

export function FillerThumb({ id }) {
  const src = thumbSrc("filler", id);
  if (src) return <ThumbImage src={src} />;
  const part = FILLER_PARTS[id];
  if (!part) return null;
  return (
    <svg viewBox={part.box} className="h-full w-full" aria-hidden="true">
      <g>{part.draw()}</g>
    </svg>
  );
}

// the wrapper paper on its own: no flowers, no ribbon
export function WrapperThumb({ wrapper, style }) {
  const src = thumbSrc("wrapper", `${wrapper}-${style}`);
  return src ? <ThumbImage src={src} /> : <WrapperThumbSvg wrapper={wrapper} style={style} />;
}

function WrapperThumbSvg({ wrapper, style }) {
  return (
    <ClientBouquet
      flowers={NO_FLOWERS}
      fillers={false}
      wrapper={wrapper}
      wrapperStyle={style}
      showBow={false}
      crop="0 70 300 320"
      className="h-full w-full"
    />
  );
}

// the bow on its own
export function RibbonThumb({ color, style }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="92 288 116 96" className="h-full w-full" aria-hidden="true">
      <Bow uid={uid} ribbon={color} style={style} />
    </svg>
  );
}
