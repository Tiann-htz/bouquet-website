// TEMPORARY dev-only helper: returns one filler type as a plain SVG string, so scripts/export-fillers.mjs can turn it into a transparent PNG.
// Positions / rotations / scales are copied 1:1 from components/Bouquet.js (the fl = { bb, eu, lv, cn, pl } block).
// Delete this file after the export (or keep it dev-only). It never runs in production.
import { svgString } from "@/lib/svgString";
import { BabysBreathSprig } from "@/components/flowers/BabysBreath";
import Carnation from "@/components/flowers/Carnation";
import Eucalyptus from "@/components/flowers/Eucalyptus";
import Lavender from "@/components/flowers/Lavender";
import PinkLily from "@/components/flowers/PinkLily";

const LAYERS = {
  babysbreath: () =>
    [
      { x: 146, r: -38, s: 0.52, seed: 1 },
      { x: 154, r: 36, s: 0.52, seed: 2 },
      { x: 150, r: -6, s: 0.46, seed: 3 },
    ].map((s) => ({ t: `translate(${s.x} 262) rotate(${s.r}) scale(${s.s})`, el: <BabysBreathSprig seed={s.seed} /> })),
  eucalyptus: () =>
    [
      { x: 142, r: -20, s: 0.44, flip: true, seed: 1 },
      { x: 158, r: 22, s: 0.44, flip: false, seed: 2 },
    ].map((e) => ({ t: `translate(${e.x} 268) rotate(${e.r}) scale(${e.s})`, el: <Eucalyptus seed={e.seed} flip={e.flip} /> })),
  lavender: () =>
    [
      { x: 142, r: -46, s: 0.5, flip: true, seed: 1 },
      { x: 158, r: 48, s: 0.5, flip: false, seed: 2 },
    ].map((l) => ({ t: `translate(${l.x} 272) rotate(${l.r}) scale(${l.s})`, el: <Lavender seed={l.seed} flip={l.flip} /> })),
  carnation: () =>
    [
      { r: -27, s: 0.45, c: "#f7a0b6" },
      { r: 29, s: 0.43, c: "#ffd0da" },
    ].map((f) => ({ t: `translate(150 300) rotate(${f.r}) scale(${f.s})`, el: <Carnation color={f.c} /> })),
  pinklily: () =>
    [
      { x: 142, r: -40, s: 0.44, flip: true, seed: 1 },
      { x: 158, r: 42, s: 0.44, flip: false, seed: 2 },
    ].map((l) => ({ t: `translate(${l.x} 246) rotate(${l.r}) scale(${l.s})`, el: <PinkLily seed={l.seed} flip={l.flip} /> })),
};

// Canvas = the bouquet's 300x400 plus padding, so nothing is cut off before the script trims it.
const PAD = 60;
const W = 300 + PAD * 2;
const H = 400 + PAD * 2;

export async function GET(request) {
  if (process.env.NODE_ENV === "production") return new Response("not found", { status: 404 });
  const type = new URL(request.url).searchParams.get("type");
  const make = LAYERS[type];
  if (!make) return new Response("unknown type", { status: 400 });
  const inner = make()
    .map(({ t, el }) => `<g transform="${t}">${svgString(el)}</g>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-PAD} ${-PAD} ${W} ${H}" width="${W}" height="${H}">${inner}</svg>`;
  return new Response(svg, { headers: { "content-type": "image/svg+xml" } });
}
