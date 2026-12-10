"use client";
import { useId, useMemo } from "react";
import ClientBouquet from "@/components/ClientBouquet";
import { Bow } from "@/components/Wrapper";
import { BabysBreathSprig } from "@/components/flowers/BabysBreath";
import Carnation from "@/components/flowers/Carnation";
import Eucalyptus from "@/components/flowers/Eucalyptus";
import Lavender from "@/components/flowers/Lavender";
import PinkLily from "@/components/flowers/PinkLily";

// Picture thumbnails for the /create pickers. Each one draws the REAL part with the same SVG code as the bouquet,
// so what the person taps is exactly what they get. They only zoom in (crop) on one part of the 300x400 bouquet canvas.

const NO_FLOWERS = [];

// one flower head with a short piece of its stem
export function FlowerThumb({ type, color }) {
  const flowers = useMemo(() => [{ type, color }], [type, color]);
  return <ClientBouquet flowers={flowers} fillers={false} showWrapper={false} showBow={false} crop="75 50 150 150" className="h-full w-full" />;
}

// one filler on its own: a single sprig (not the mirrored pair used in the bouquet), zoomed to fit its own size.
// viewBox = the sprig's measured box plus a little padding (fixed numbers, because the picker tiles can be hidden when they mount).
const FILLER_PARTS = {
  babysbreath: { box: "-188.3 -355.5 376 376", draw: () => <BabysBreathSprig seed={1} /> },
  eucalyptus: { box: "-150 -377.2 395.5 395.5", draw: () => <Eucalyptus seed={2} flip={false} /> },
  lavender: { box: "-210.1 -370.8 413 413", draw: () => <Lavender seed={2} flip={false} /> },
  carnation: { box: "-200.3 -386.3 405.5 405.5", draw: () => <Carnation color="#f7a0b6" /> },
  pinklily: { box: "-199.4 -380.7 399.2 399.2", draw: () => <PinkLily seed={2} flip={false} /> },
};

export function FillerThumb({ id }) {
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
