"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

import RoseLeaf from "@/components/flowers/RoseLeaf";
import TulipLeaf from "@/components/flowers/TulipLeaf";
import SunflowerLeaf from "@/components/flowers/SunflowerLeaf";
import DaisyLeaf from "@/components/flowers/DaisyLeaf";
import Rose, { RoseDefs } from "@/components/flowers/Rose";
import Tulip, { TulipDefs } from "@/components/flowers/Tulip";
import Sunflower, { SunflowerDefs } from "@/components/flowers/Sunflower";
import Daisy, { DaisyDefs } from "@/components/flowers/Daisy";
import { BabysBreathSprig } from "@/components/flowers/BabysBreath";
import Carnation from "@/components/flowers/Carnation";
import Eucalyptus from "@/components/flowers/Eucalyptus";
import Lavender from "@/components/flowers/Lavender";
import PinkLily from "@/components/flowers/PinkLily";
import Envelope from "@/components/Envelope";
import Teddy from "@/components/Teddy";
import Cat from "@/components/Cat";
import Bear from "@/components/Bear";
import Otter from "@/components/Otter";
import { HeartSticker, FloatingHearts } from "@/components/Hearts";
import { Background, BACKGROUNDS } from "@/components/Backgrounds";
import FullFlower from "@/components/flowers/FullFlower";
import { WrapperDefs, WrapperBack, WrapperFront, Bow, WRAPPER_STYLES, RIBBON_STYLES } from "@/components/Wrapper";
import { FLOWER_COLORS, ENVELOPE_PLAIN_COLORS, WRAPPERS, RIBBONS } from "@/lib/data";

// Registry: when a new asset version is approved, update it here.
const FLOWERS = {
  rose: { label: "Rose", C: Rose, Defs: RoseDefs, scale: 0.95, views: true },
  tulip: { label: "Tulip", C: Tulip, Defs: TulipDefs, scale: 1.1, views: true },
  sunflower: { label: "Sunflower", C: Sunflower, Defs: SunflowerDefs, scale: 0.9, views: true },
  daisy: { label: "Daisy", C: Daisy, Defs: DaisyDefs, scale: 1.1, views: true },
};
// Sample flowers for the "Bouquet preview" (test the ribbon + wrapper colors with real flowers and leaves)
const PREVIEW = [
  { type: "sunflower", x: 150, y: 92, tilt: 0, color: "#facc15", seed: 1, variant: "gentle", view: "front" },
  { type: "rose", x: 96, y: 168, tilt: -16, color: "#e11d48", seed: 4, variant: "s", view: "left" },
  { type: "tulip", x: 204, y: 158, tilt: 16, color: "#f472b6", seed: 7, variant: "right", view: "right" },
  { type: "daisy", x: 150, y: 206, tilt: 0, color: "#ffffff", seed: 10, variant: "left", view: "front" },
];
// Fillers shown in the "Bouquet preview". While checking a new filler, keep only the 1 that matches it best
// (so the new one is clearly visible), then turn all of them on at the end.
const PREVIEW_FILLERS = ["babysbreath", "eucalyptus", "pinklily", "lavender", "carnation"];
const OTHERS = [
  { id: "roseleaf", label: "Rose leaf" },
  { id: "tulipleaf", label: "Tulip leaf" },
  { id: "sunflowerleaf", label: "Sunflower leaf" },
  { id: "daisyleaf", label: "Daisy leaf" },
  { id: "babysbreath", label: "Baby's Breath (filler)" },
  { id: "carnation", label: "Carnation (filler)" },
  { id: "eucalyptus", label: "Eucalyptus (filler)" },
  { id: "lavender", label: "Lavender (filler)" },
  { id: "pinklily", label: "Pink Lily (filler)" },
  { id: "envelope", label: "Envelope" },
  { id: "teddy", label: "Teddy bear" },
  { id: "cat", label: "Cat" },
  { id: "bear", label: "Bear" },
  { id: "otter", label: "Otter" },
  { id: "hearts", label: "Hearts" },
  { id: "backgrounds", label: "Backgrounds" },
  { id: "fullflower", label: "Flower + stem" },
  { id: "preview", label: "Bouquet preview" },
  { id: "wrapper", label: "Wrapper" },
  { id: "ribbon", label: "Ribbon / Bow" },
];

// Approximate facing until each flower has real 3D views (see PLAN.md 3.x)
const VIEWS = {
  front: "",
  left: "rotate(-18) scale(0.82 1)",
  right: "rotate(18) scale(0.82 1)",
  side: "scale(0.45 1)",
};

const BGS = {
  white: { background: "#ffffff" },
  dark: { background: "#1e293b" },
  checker: {
    backgroundColor: "#fff",
    backgroundImage:
      "linear-gradient(45deg,#e5e7eb 25%,transparent 25%),linear-gradient(-45deg,#e5e7eb 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e5e7eb 75%),linear-gradient(-45deg,transparent 75%,#e5e7eb 75%)",
    backgroundSize: "20px 20px",
    backgroundPosition: "0 0,0 10px,10px -10px,-10px 0",
  },
};

const UID = "lab";

function LeafGrad() {
  return (
    <linearGradient id={`${UID}-lf`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#14532d" />
      <stop offset="0.5" stopColor="#15803d" />
      <stop offset="1" stopColor="#4ade80" />
    </linearGradient>
  );
}

export default function LabPage() {
  const [asset, setAsset] = useState("rose");
  const [color, setColor] = useState(FLOWER_COLORS.rose[0]);
  const [view, setView] = useState("front");
  const [zoom, setZoom] = useState(100);
  const [bg, setBg] = useState("white");
  const [wrapper, setWrapper] = useState("kraft");
  const [wstyle, setWstyle] = useState("layered");
  const [ribbon, setRibbon] = useState(RIBBONS[0]);
  const [rstyle, setRstyle] = useState("satin");
  const [inside, setInside] = useState(false);
  const [seed, setSeed] = useState(1);
  const [envOpen, setEnvOpen] = useState(false);
  const [letterPos, setLetterPos] = useState(0);
  const [envAll, setEnvAll] = useState(true);
  const [envVariant, setEnvVariant] = useState("lavender");
  const [teddyPose, setTeddyPose] = useState("heart");
  const [teddyMove, setTeddyMove] = useState(false);
  const [tick, setTick] = useState(0);
  const [bgId, setBgId] = useState("softpink");
  const [showBouquet, setShowBouquet] = useState(true);
  const [bgLayout, setBgLayout] = useState("mobile");
  const [ffType, setFfType] = useState("all");
  const [ffTilt, setFfTilt] = useState(0);
  const [extra, setExtra] = useState("none");
  const [extraHearts, setExtraHearts] = useState(false);
  useEffect(() => {
    if (!teddyMove) return;
    const id = setInterval(() => setTick((n) => n + 1), 40);
    return () => clearInterval(id);
  }, [teddyMove]);
  const swatches =
    asset === "fullflower"
      ? FLOWER_COLORS[ffType === "all" ? "rose" : ffType]
      : asset === "backgrounds"
      ? BACKGROUNDS.find((b) => b.id === bgId).colors
      : asset === "envelope" && envVariant === "plain"
        ? ENVELOPE_PLAIN_COLORS
        : FLOWER_COLORS[asset];
  const [pos, setPos] = useState({ x: 150, y: 120, tilt: 0, size: 100 });

  const isFlower = !!FLOWERS[asset];
  const F = FLOWERS[asset];

  function pick(id) {
    setAsset(id);
    if (id === "fullflower") setColor(FLOWER_COLORS[ffType === "all" ? "rose" : ffType][0]);
    else if (id === "backgrounds") setColor(BACKGROUNDS.find((b) => b.id === bgId).colors[0]);
    else if (FLOWER_COLORS[id]) setColor(FLOWER_COLORS[id][0]);
    if (!FLOWERS[id]) setInside(false);
    setView(FLOWERS[id]?.view || "front");
  }

  const fid = `${UID}f`;
  const flowerNode = isFlower ? (
    <g transform={F.views ? undefined : VIEWS[view]}>
      <F.C id={fid} color={color} view={view} />
    </g>
  ) : null;

  let stage;
  if (isFlower && inside) {
    stage = (
      <svg viewBox="0 0 300 400" style={{ width: `${4.8 * zoom}px` }}>
        <defs>
          <LeafGrad />
          <WrapperDefs uid={UID} wrapper={wrapper} />
          <F.Defs id={fid} color={color} />
        </defs>
        <WrapperBack wrapper={wrapper} style={wstyle} />
        <path d={`M${pos.x} ${pos.y + 20} C${pos.x} ${pos.y + 90} 150 240 150 305`} stroke="#14532d" strokeWidth="6" fill="none" strokeLinecap="round" />
        <g transform={`translate(${pos.x} ${pos.y}) rotate(${pos.tilt}) scale(${(F.scale * pos.size) / 100})`}>{flowerNode}</g>
        <WrapperFront uid={UID} wrapper={wrapper} style={wstyle} />
        <Bow uid={UID} ribbon={ribbon} style={rstyle} />
      </svg>
    );
  } else if (isFlower) {
    stage = (
      <svg viewBox="-65 -75 130 145" style={{ width: `${4.8 * zoom}px` }}>
        <defs>
          <F.Defs id={fid} color={color} />
        </defs>
        {flowerNode}
      </svg>
    );
  } else if (asset === "roseleaf") {
    stage = (
      <svg viewBox="-62 -180 124 190" style={{ width: `${3.6 * zoom}px` }}>
        <RoseLeaf />
      </svg>
    );
  } else if (asset === "tulipleaf") {
    stage = (
      <svg viewBox="-62 -125 124 135" style={{ width: `${4.4 * zoom}px` }}>
        <TulipLeaf />
      </svg>
    );
  } else if (asset === "sunflowerleaf") {
    stage = (
      <svg viewBox="-55 -125 110 135" style={{ width: `${4.4 * zoom}px` }}>
        <SunflowerLeaf />
      </svg>
    );
  } else if (asset === "daisyleaf") {
    stage = (
      <svg viewBox="-70 -85 140 95" style={{ width: `${4.4 * zoom}px` }}>
        <g transform="translate(-26 0) rotate(-12)"><DaisyLeaf variant="lobed" /></g>
        <g transform="translate(26 0) rotate(12)"><DaisyLeaf variant="soft" /></g>
      </svg>
    );
  } else if (asset === "babysbreath") {
    stage = (
      <svg viewBox="-150 -350 300 370" style={{ width: `${3.4 * zoom}px` }}>
        <BabysBreathSprig color={color} seed={seed} />
      </svg>
    );
  } else if (asset === "pinklily") {
    stage = (
      <svg viewBox="-150 -360 300 375" style={{ width: `${3.2 * zoom}px` }}>
        <PinkLily color={color} seed={seed} />
      </svg>
    );
  } else if (asset === "lavender") {
    stage = (
      <svg viewBox="-170 -370 340 385" style={{ width: `${3.2 * zoom}px` }}>
        <Lavender color={color} seed={seed} />
      </svg>
    );
  } else if (asset === "eucalyptus") {
    stage = (
      <svg viewBox="-110 -380 340 400" style={{ width: `${3.2 * zoom}px` }}>
        <Eucalyptus seed={seed} />
      </svg>
    );
  } else if (asset === "carnation") {
    stage = (
      <svg viewBox="-110 -385 220 400" style={{ width: `${3.2 * zoom}px` }}>
        <Carnation color={color} />
      </svg>
    );
  } else if (asset === "envelope") {
    // 6.1b: closed + wax seal, open with the flap up, letter card sliding out
    stage = envAll ? (
      <svg viewBox="-520 -225 1040 345" style={{ width: `${7.2 * zoom}px` }}>
        <g transform="translate(-345 0)"><Envelope color={color} seed={1} variant={envVariant} pattern={envVariant !== "plain"} id="env-a" open={0} /></g>
        <g><Envelope color={color} seed={1} variant={envVariant} pattern={envVariant !== "plain"} id="env-b" open={1} letter={0} /></g>
        <g transform="translate(345 0)"><Envelope color={color} seed={1} variant={envVariant} pattern={envVariant !== "plain"} id="env-c" open={1} letter={0.6} /></g>
      </svg>
    ) : (
      <svg viewBox="-170 -225 340 345" style={{ width: `${2.6 * zoom}px` }}>
        <Envelope color={color} seed={1} variant={envVariant} pattern={envVariant !== "plain"} open={envOpen ? 1 : 0} letter={letterPos / 100} />
      </svg>
    );
  } else if (asset === "teddy") {
    const wave = teddyPose === "wave";
    const mv = teddyMove ? 1 : 0;
    stage = (
      <svg viewBox="-130 -250 260 265" style={{ width: `${4.2 * zoom}px` }}>
        <g transform={`translate(0 ${-6 * mv * Math.abs(Math.sin(tick / 6))})`}>
          <Teddy color={color} heart={!wave} armR={wave ? -105 + 18 * mv * Math.sin(tick / 4) : 20} tilt={3 * mv * Math.sin(tick / 8)} />
        </g>
      </svg>
    );
  } else if (asset === "cat") {
    const wave = teddyPose === "wave";
    const mv = teddyMove ? 1 : 0;
    stage = (
      <svg viewBox="-130 -222 260 238" style={{ width: `${4.2 * zoom}px` }}>
        <g transform={`translate(0 ${-5 * mv * Math.abs(Math.sin(tick / 6))})`}>
          <Cat color={color} heart={!wave} wave={wave} armAngle={-115 + 18 * mv * Math.sin(tick / 4)} tilt={3 * mv * Math.sin(tick / 8)} tail={10 * mv * Math.sin(tick / 7)} />
        </g>
      </svg>
    );
  } else if (asset === "bear") {
    const wave = teddyPose === "wave";
    const mv = teddyMove ? 1 : 0;
    stage = (
      <svg viewBox="-130 -245 260 262" style={{ width: `${4.2 * zoom}px` }}>
        <g transform={`translate(0 ${-5 * mv * Math.abs(Math.sin(tick / 6))})`}>
          <Bear color={color} heart={!wave} wave={wave} armAngle={-130 + 18 * mv * Math.sin(tick / 4)} tilt={3 * mv * Math.sin(tick / 8)} />
        </g>
      </svg>
    );
  } else if (asset === "otter") {
    const wave = teddyPose === "wave";
    const mv = teddyMove ? 1 : 0;
    stage = (
      <svg viewBox="-130 -235 260 252" style={{ width: `${4.2 * zoom}px` }}>
        <g transform={`translate(0 ${-5 * mv * Math.abs(Math.sin(tick / 6))})`}>
          <Otter color={color} heart={!wave} wave={wave} armAngle={-130 + 18 * mv * Math.sin(tick / 4)} tilt={3 * mv * Math.sin(tick / 8)} tail={8 * mv * Math.sin(tick / 7)} />
        </g>
      </svg>
    );
  } else if (asset === "fullflower") {
    // Phase 7.1: head + own stem + own leaves. "All 4" = a bare bunch (no wrapper) to compare the curves.
    const GATHER = [150, 338];
    const ALL4 = [
      { type: "sunflower", color: "#facc15", head: [150, 74], tilt: 4, variant: "gentle" },
      { type: "rose", color: "#e11d48", head: [88, 122], tilt: -18, variant: "s" },
      { type: "tulip", color: "#f472b6", head: [212, 112], tilt: 18, variant: "right" },
      { type: "daisy", color: "#ffffff", head: [152, 168], tilt: -4, variant: "left" },
    ];
    stage = (
      <svg viewBox="0 0 300 400" style={{ width: `${4.8 * zoom}px` }}>
        {ffType === "all" ? (
          <g>
            {ALL4.map((f, i) => (
              <FullFlower key={`s${i}`} {...f} id={`${UID}ffs${i}`} seed={seed + i * 3} gather={[GATHER[0] + (i - 1.5) * 4, GATHER[1]]} parts="stem" />
            ))}
            {ALL4.map((f, i) => (
              <FullFlower key={`h${i}`} {...f} id={`${UID}ffh${i}`} seed={seed + i * 3} gather={GATHER} parts="head" />
            ))}
          </g>
        ) : (
          <FullFlower type={ffType} color={color} id={`${UID}ff`} head={[150, 95]} gather={GATHER} tilt={ffTilt} size={1.25} seed={seed} view={view} />
        )}
      </svg>
    );
  } else if (asset === "hearts") {
    const sizes = [["s", 70], ["m", 180], ["l", 290]];
    stage = (
      <svg viewBox="0 0 360 640" style={{ width: `${3.4 * zoom}px` }}>
        {FLOWER_COLORS.hearts.map((c, ri) =>
          sizes.map(([sz, cx]) => (
            <g key={`${c}-${sz}`} transform={`translate(${cx} ${58 + ri * 105})`}>
              <HeartSticker color={c} size={sz} />
            </g>
          ))
        )}
        {sizes.map(([sz, cx]) => (
          <text key={sz} x={cx} y="342" textAnchor="middle" fontSize="12" fill="#9f1239" opacity="0.6">{sz.toUpperCase()}</text>
        ))}
        <rect x="2" y="354" width="356" height="276" rx="14" fill="none" stroke="#fda4af" strokeDasharray="5 5" />
        <g transform="translate(0 357)">
          <FloatingHearts color={color} count={12} t={tick} />
        </g>
      </svg>
    );
  } else if (asset === "preview" || asset === "backgrounds") {
    // Test bouquet: sample flowers with their own stems + leaves (FullFlower) inside the chosen wrapper and ribbon.
    const PREVIEW_GATHER = [150, 305];
    const inBg = asset === "backgrounds";
    const withExtra = !inBg && extra !== "none";
    const bouquetSvg = (
      <svg viewBox={withExtra ? "0 0 345 400" : "0 0 300 400"} style={{ width: inBg ? "100%" : `${(withExtra ? 5.5 : 4.8) * zoom}px`, display: "block" }}>
        <defs>
          <WrapperDefs uid={UID} wrapper={wrapper} />
        </defs>
        <WrapperBack wrapper={wrapper} style={wstyle} />
        {/* filler: baby's breath sprigs behind the flowers */}
        {PREVIEW_FILLERS.includes("babysbreath") && [
          { x: 146, r: -38, s: 0.52, seed: 1 },
          { x: 154, r: 36, s: 0.52, seed: 2 },
          { x: 150, r: -6, s: 0.46, seed: 3 },
        ].map((b, i) => (
          <g key={`bb${i}`} transform={`translate(${b.x} 262) rotate(${b.r}) scale(${b.s})`}>
            <BabysBreathSprig seed={b.seed} />
          </g>
        ))}
        {/* filler: eucalyptus sprigs framing the bunch, behind everything */}
        {PREVIEW_FILLERS.includes("eucalyptus") && [
          { x: 142, r: -20, s: 0.44, flip: true, seed: 1 },
          { x: 158, r: 22, s: 0.44, flip: false, seed: 2 },
        ].map((e, i) => (
          <g key={`eu${i}`} transform={`translate(${e.x} 268) rotate(${e.r}) scale(${e.s})`}>
            <Eucalyptus seed={e.seed} flip={e.flip} />
          </g>
        ))}
        {/* filler: lavender sprigs leaning out on both sides */}
        {PREVIEW_FILLERS.includes("lavender") && [
          { x: 142, r: -46, s: 0.5, flip: true, seed: 1 },
          { x: 158, r: 48, s: 0.5, flip: false, seed: 2 },
        ].map((l, i) => (
          <g key={`lv${i}`} transform={`translate(${l.x} 272) rotate(${l.r}) scale(${l.s})`}>
            <Lavender seed={l.seed} flip={l.flip} />
          </g>
        ))}
        {/* filler: carnations leaning out of the bunch */}
        {PREVIEW_FILLERS.includes("carnation") && [
          { r: -27, s: 0.45, c: "#f7a0b6" },
          { r: 29, s: 0.43, c: "#ffd0da" },
        ].map((f, i) => (
          <g key={`cn${i}`} transform={`translate(150 300) rotate(${f.r}) scale(${f.s})`}>
            <Carnation color={f.c} />
          </g>
        ))}
        {/* filler: pink lily sprigs leaning out on both sides */}
        {PREVIEW_FILLERS.includes("pinklily") && [
          { x: 142, r: -40, s: 0.44, flip: true, seed: 1 },
          { x: 158, r: 42, s: 0.44, flip: false, seed: 2 },
        ].map((l, i) => (
          <g key={`pl${i}`} transform={`translate(${l.x} 246) rotate(${l.r}) scale(${l.s})`}>
            <PinkLily seed={l.seed} flip={l.flip} />
          </g>
        ))}
        {PREVIEW.map((p, i) => (
          <FullFlower key={`s${i}`} type={p.type} color={p.color} id={`${UID}pf${i}`} head={[p.x, p.y]} gather={PREVIEW_GATHER} tilt={p.tilt} seed={p.seed} variant={p.variant} parts="stem" />
        ))}
        {PREVIEW.map((p, i) => (
          <FullFlower key={`f${i}`} type={p.type} color={p.color} id={`${UID}pf${i}`} head={[p.x, p.y]} gather={PREVIEW_GATHER} tilt={p.tilt} seed={p.seed} variant={p.variant} view={p.view} parts="head" />
        ))}
        <WrapperFront uid={UID} wrapper={wrapper} style={wstyle} />
        <Bow uid={UID} ribbon={ribbon} style={rstyle} />
        {extraHearts && [
          { x: 108, y: 292, s: 0.3, c: "#e11d48", r: -14 },
          { x: 196, y: 280, s: 0.38, c: "#f472b6", r: 12 },
          { x: 184, y: 334, s: 0.28, c: "#fb7185", r: 8 },
        ].map((h, i) => (
          <g key={`hs${i}`} transform={`translate(${h.x} ${h.y}) rotate(${h.r})`}>
            <HeartSticker color={h.c} size={h.s} />
          </g>
        ))}
        {withExtra && (
          <g transform="translate(278 368) scale(0.5)">
            {extra === "teddy" && <Teddy heart />}
            {extra === "cat" && <Cat heart />}
            {extra === "bear" && <Bear heart />}
            {extra === "otter" && <Otter heart />}
          </g>
        )}
      </svg>
    );
    if (inBg) {
      // Backgrounds preview: the chosen background (mobile 3:5 or desktop 16:9) with the test bouquet in front, plus the 4 defaults below.
      const desk = bgLayout === "desktop";
      const W = (desk ? 5.6 : 3.0) * zoom;
      stage = (
        <div className="flex flex-col items-center gap-4">
          <div style={{ position: "relative", width: `${W}px`, aspectRatio: desk ? "16 / 9" : "3 / 5", overflow: "hidden", borderRadius: 18, boxShadow: "0 6px 24px rgba(120,40,70,0.18)" }}>
            <div style={{ position: "absolute", inset: 0 }}>
              <Background id={bgId} color={color} t={tick} uid="bgmain" layout={bgLayout} />
            </div>
            {showBouquet && (
              <div style={{ position: "absolute", left: desk ? "35%" : "9%", right: desk ? "35%" : "9%", bottom: desk ? "3%" : "4%" }}>{bouquetSvg}</div>
            )}
          </div>
          <div className="flex gap-3">
            {BACKGROUNDS.map((b) => (
              <button
                key={b.id}
                onClick={() => { setBgId(b.id); setColor(b.colors[0]); }}
                title={b.label}
                style={{ width: desk ? 120 : 70, aspectRatio: desk ? "16 / 9" : "3 / 5", overflow: "hidden", borderRadius: 10 }}
                className={`ring-2 ${bgId === b.id ? "ring-rose-600" : "ring-rose-200"}`}
              >
                <Background id={b.id} color={bgId === b.id ? color : b.colors[0]} uid={`bgt-${b.id}`} layout={bgLayout} />
              </button>
            ))}
          </div>
        </div>
      );
    } else {
      stage = bouquetSvg;
    }
  } else if (asset === "wrapper") {
    stage = (
      <svg viewBox="0 0 300 400" style={{ width: `${4.8 * zoom}px` }}>
        <defs>
          <WrapperDefs uid={UID} wrapper={wrapper} />
        </defs>
        <WrapperBack wrapper={wrapper} style={wstyle} />
        <WrapperFront uid={UID} wrapper={wrapper} style={wstyle} />
      </svg>
    );
  } else {
    stage = (
      <svg viewBox="85 285 130 120" style={{ width: `${4.8 * zoom}px` }}>
        <Bow uid={UID} ribbon={ribbon} style={rstyle} />
      </svg>
    );
  }

  const btn = (active) => `btn ${active ? "btn-primary" : "btn-ghost"} !px-3 !py-1.5 text-sm`;
  const Slider = ({ label, min, max, value, onChange }) => (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-14">{label}</span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="flex-1" />
      <span className="w-10 text-right tabular-nums">{value}</span>
    </label>
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-6">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold text-rose-900">Design Lab</h1>
        <Link href="/create" className="text-sm text-rose-700 underline">Back to creator</Link>
      </header>

      <div className="grid gap-6 md:grid-cols-[300px_1fr]">
        <aside className="flex flex-col gap-5 rounded-2xl bg-white/70 p-4 text-sm">
          <div>
            <p className="mb-2 font-medium">Asset</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(FLOWERS).map(([id, f]) => (
                <button key={id} onClick={() => pick(id)} className={btn(asset === id)}>{f.label}</button>
              ))}
              {OTHERS.map((o) => (
                <button key={o.id} onClick={() => pick(o.id)} className={btn(asset === o.id)}>{o.label}</button>
              ))}
            </div>
          </div>

          {!isFlower && (FLOWER_COLORS[asset] || asset === "backgrounds" || (asset === "fullflower" && ffType !== "all")) && (
            <div>
              <p className="mb-2 font-medium">Color</p>
              <div className="flex flex-wrap gap-2">
                {swatches.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    style={{ background: c }}
                    className={`h-8 w-8 rounded-full ring-2 ${color === c ? "ring-rose-600" : "ring-rose-200"}`}
                    aria-label={c}
                  />
                ))}
              </div>
            </div>
          )}

          {isFlower && (
            <>
              <div>
                <p className="mb-2 font-medium">Facing (approximate for flowers without real views yet)</p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(VIEWS).map((v) => (
                    <button key={v} onClick={() => setView(v)} className={btn(view === v)}>{v}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 font-medium">Color</p>
                <div className="flex flex-wrap gap-2">
                  {swatches.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      style={{ background: c }}
                      className={`h-8 w-8 rounded-full ring-2 ${color === c ? "ring-rose-600" : "ring-rose-200"}`}
                      aria-label={c}
                    />
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={inside} onChange={(e) => setInside(e.target.checked)} />
                Inside wrapper
              </label>
              {inside && (
                <div className="flex flex-col gap-2">
                  <Slider label="X" min={40} max={260} value={pos.x} onChange={(x) => setPos({ ...pos, x })} />
                  <Slider label="Y" min={60} max={200} value={pos.y} onChange={(y) => setPos({ ...pos, y })} />
                  <Slider label="Tilt" min={-70} max={70} value={pos.tilt} onChange={(tilt) => setPos({ ...pos, tilt })} />
                  <Slider label="Size" min={50} max={160} value={pos.size} onChange={(size) => setPos({ ...pos, size })} />
                </div>
              )}
            </>
          )}

          {(asset === "wrapper" || asset === "preview" || asset === "backgrounds" || inside) && (
            <div>
              <p className="mb-2 font-medium">Wrapper style</p>
              <div className="mb-3 flex flex-wrap gap-2">
                {WRAPPER_STYLES.map((s) => (
                  <button key={s.id} onClick={() => setWstyle(s.id)} className={btn(wstyle === s.id)}>{s.label}</button>
                ))}
              </div>
              <p className="mb-2 font-medium">Wrapper color</p>
              <div className="flex flex-wrap gap-2">
                {WRAPPERS.map((w) => (
                  <button key={w.id} onClick={() => setWrapper(w.id)} className={btn(wrapper === w.id)}>{w.label}</button>
                ))}
              </div>
            </div>
          )}

          {(asset === "ribbon" || asset === "preview" || asset === "backgrounds" || inside) && (
            <div>
              <p className="mb-2 font-medium">Ribbon style</p>
              <div className="mb-3 flex flex-wrap gap-2">
                {RIBBON_STYLES.map((s) => (
                  <button key={s.id} onClick={() => setRstyle(s.id)} className={btn(rstyle === s.id)}>{s.label}</button>
                ))}
              </div>
              <p className="mb-2 font-medium">Ribbon color</p>
              <div className="flex gap-2">
                {RIBBONS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setRibbon(c)}
                    style={{ background: c }}
                    className={`h-8 w-8 rounded-full ring-2 ${ribbon === c ? "ring-rose-600" : "ring-rose-200"}`}
                    aria-label={c}
                  />
                ))}
              </div>
            </div>
          )}

          {asset === "preview" && (
            <div>
              <p className="mb-2 font-medium">Extras (beside the bouquet)</p>
              <div className="mb-3 flex flex-wrap gap-2">
                {[["none", "None"], ["teddy", "Teddy bear"], ["cat", "Cat"], ["bear", "Bear"], ["otter", "Otter"]].map(([id, label]) => (
                  <button key={id} onClick={() => setExtra(id)} className={btn(extra === id)}>{label}</button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={extraHearts} onChange={(e) => setExtraHearts(e.target.checked)} />
                Heart stickers on the bouquet
              </label>
            </div>
          )}

          {(asset === "babysbreath" || asset === "eucalyptus" || asset === "lavender" || asset === "pinklily") && (
            <div>
              <Slider label="Variation" min={1} max={9} value={seed} onChange={setSeed} />
            </div>
          )}
          {(asset === "teddy" || asset === "cat" || asset === "bear" || asset === "otter") && (
            <div>
              <p className="mb-2 text-sm text-rose-900/70">Pose</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setTeddyPose("heart")} className={btn(teddyPose === "heart")}>Hold heart</button>
                <button onClick={() => setTeddyPose("wave")} className={btn(teddyPose === "wave")}>Wave</button>
              </div>
              <label className="mt-3 flex items-center gap-2 text-sm text-rose-900/80">
                <input type="checkbox" checked={teddyMove} onChange={(e) => setTeddyMove(e.target.checked)} />
                Wave / bounce check
              </label>
            </div>
          )}
          {asset === "backgrounds" && (
            <div className="flex flex-col gap-3">
              <div>
                <p className="mb-2 font-medium">Background</p>
                <div className="flex flex-wrap gap-2">
                  {BACKGROUNDS.map((b) => (
                    <button key={b.id} onClick={() => { setBgId(b.id); setColor(b.colors[0]); }} className={btn(bgId === b.id)}>{b.label}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 font-medium">Screen</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setBgLayout("mobile")} className={btn(bgLayout === "mobile")}>Mobile (3:5)</button>
                  <button onClick={() => setBgLayout("desktop")} className={btn(bgLayout === "desktop")}>Desktop (16:9)</button>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-rose-900/80">
                <input type="checkbox" checked={showBouquet} onChange={(e) => setShowBouquet(e.target.checked)} />
                Show test bouquet in front
              </label>
              <label className="flex items-center gap-2 text-sm text-rose-900/80">
                <input type="checkbox" checked={teddyMove} onChange={(e) => setTeddyMove(e.target.checked)} />
                Animation check (stars, hearts, clouds)
              </label>
            </div>
          )}
          {asset === "fullflower" && (
            <div className="flex flex-col gap-3">
              <div>
                <p className="mb-2 font-medium">Flower</p>
                <div className="flex flex-wrap gap-2">
                  {[["all", "All 4 together"], ["rose", "Rose"], ["tulip", "Tulip"], ["sunflower", "Sunflower"], ["daisy", "Daisy"]].map(([k, label]) => (
                    <button key={k} onClick={() => { setFfType(k); setColor(FLOWER_COLORS[k === "all" ? "rose" : k][0]); }} className={btn(ffType === k)}>{label}</button>
                  ))}
                </div>
              </div>
              <Slider label="Variation" min={1} max={9} value={seed} onChange={setSeed} />
              {ffType !== "all" && <Slider label="Head tilt" min={-40} max={40} value={ffTilt} onChange={setFfTilt} />}
              {ffType !== "all" && (
                <div>
                  <p className="mb-2 font-medium">Facing</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(VIEWS).map((v) => (
                      <button key={v} onClick={() => setView(v)} className={btn(view === v)}>{v}</button>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-xs text-rose-900/60">Variation changes the stem curve, the leaf angles and the sides. Every flower gets its own curve, all of them end at one gather point.</p>
            </div>
          )}
          {asset === "hearts" && (
            <label className="flex items-center gap-2 text-sm text-rose-900/80">
              <input type="checkbox" checked={teddyMove} onChange={(e) => setTeddyMove(e.target.checked)} />
              Float animation check
            </label>
          )}
          {asset === "envelope" && (
            <div className="flex flex-col gap-2">
              <p className="font-medium">Pattern (from the PNG sheets)</p>
              <div className="flex flex-wrap gap-2">
                {[["lavender", "Lavender", "#b9a2e0"], ["magnolia", "Magnolia", "#f6c1cc"], ["rose", "Rose", "#f9c6d3"], ["floral", "Floral", "#fdf3dc"], ["valentine", "Valentine", "#fff3f4"], ["plain", "Plain", ENVELOPE_PLAIN_COLORS[0]]].map(([v, label, c]) => (
                  <button key={v} onClick={() => { setEnvVariant(v); setColor(c); }} className={btn(envVariant === v)}>{label}</button>
                ))}
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={envAll} onChange={(e) => setEnvAll(e.target.checked)} />
                Show 3 states (closed / open / letter out)
              </label>
              {!envAll && (
                <>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={envOpen} onChange={(e) => setEnvOpen(e.target.checked)} />
                    Open flap
                  </label>
                  {envOpen && <Slider label="Letter" min={0} max={100} value={letterPos} onChange={setLetterPos} />}
                </>
              )}
            </div>
          )}
          <div>
            <Slider label="Zoom %" min={50} max={400} value={zoom} onChange={setZoom} />
          </div>
          <div>
            <p className="mb-2 font-medium">Background</p>
            <div className="flex gap-2">
              {Object.keys(BGS).map((b) => (
                <button key={b} onClick={() => setBg(b)} className={btn(bg === b)}>{b}</button>
              ))}
            </div>
          </div>
        </aside>

        <section className="h-[680px] overflow-auto rounded-2xl border border-rose-200 p-4" style={BGS[bg]}>
          <div className="flex min-h-full min-w-full items-center justify-center">{stage}</div>
        </section>
      </div>
    </main>
  );
}
