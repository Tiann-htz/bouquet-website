"use client";
import { memo, useEffect, useRef, useState } from "react";
import { HEART_D } from "@/components/Hearts";

function hexRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  const A = hexRgb(a);
  const B = hexRgb(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The first color of each list is the DEFAULT. All tones of a background are derived from the one chosen color.
export const BACKGROUNDS = [
  { id: "softpink", label: "Soft pink", colors: ["#fbd3df", "#fde2cf", "#e9d5f7", "#d4e8fb", "#d6f0e0"] },
  { id: "night", label: "Night sky", colors: ["#3a3f86", "#25456b", "#4a3470", "#2f3350", "#1f4a52"] },
  { id: "garden", label: "Garden", colors: ["#8fd19e", "#b5d98a", "#9fd8cf", "#f0c58f", "#d9b3e8"] },
  { id: "cream", label: "Plain cream", colors: ["#fbf1dc", "#fdf6ec", "#f3ece1", "#eef3ea", "#f4eaf1"] },
];

// mobile = portrait phone (3:5), desktop = landscape (16:9). Scenes scale to the size they get.
export const BG_SIZES = { mobile: [300, 500], desktop: [800, 450] };

const SPARK = "M0 -1Q0.14 -0.14 1 0Q0.14 0.14 0 1Q-0.14 0.14 -1 0Q-0.14 -0.14 0 -1Z";

function SoftPink({ color, t, uid, w, h, animate = false }) {
  const base = Math.min(w, h * 0.6);
  const sc = base / 300;
  const top = mix(color, "#ffffff", 0.62);
  const bot = mix(color, "#ffffff", 0.18);
  const glow = mix(color, "#ffffff", 0.85);
  const r = rng(7);
  const count = Math.round((w * h) / 16000);
  const hearts = Array.from({ length: count }, (_, i) => ({
    x: (((i * 5) % count) + r() * 0.8) * (w / count),
    y0: r() * h,
    k: (0.16 + r() * 0.26) * sc,
    rot: -25 + r() * 50,
    sp: 0.25 + r() * 0.35,
    ph: r() * 6.28,
    tone: r() * 0.5,
  }));
  const dots = Array.from({ length: Math.round((w * h) / 9000) }, () => ({ x: r() * w, y: r() * h, k: (0.8 + r() * 1.8) * sc, o: 0.25 + r() * 0.35 }));
  const span = h + 40;
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
        <radialGradient id={`${uid}-a`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={glow} stopOpacity="0.9" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${uid}-g)`} />
      <circle cx={0.23 * w} cy={0.18 * h} r={0.4 * base} fill={`url(#${uid}-a)`} />
      <circle cx={0.83 * w} cy={0.52 * h} r={0.37 * base} fill={`url(#${uid}-a)`} />
      <circle cx={0.3 * w} cy={0.9 * h} r={0.43 * base} fill={`url(#${uid}-a)`} />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={d.k.toFixed(2)} fill="#ffffff" opacity={d.o.toFixed(2)} />
      ))}
      {hearts.map((p, i) => {
        const shape = (
          <>
            <path d={HEART_D} fill={mix(color, "#ffffff", p.tone)} />
            <ellipse cx="-27" cy="-23" rx="10" ry="5.5" transform="rotate(-42 -27 -23)" fill="#ffffff" opacity="0.55" />
          </>
        );
        // Animated mode: the floating hearts are separate HTML layers (see RisingHearts), so this SVG stays still and is painted once.
        if (animate) return null;
        const y = (((p.y0 - t * p.sp) % span) + span) % span - 20;
        const x = p.x + Math.sin(t / 30 + p.ph) * 6;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${p.rot.toFixed(0)}) scale(${p.k.toFixed(2)})`} opacity="0.5">
            {shape}
          </g>
        );
      })}
    </g>
  );
}

function Night({ color, t, uid, w, h }) {
  const sc = Math.min(w, h * 0.6) / 300;
  const top = mix(color, "#0e1030", 0.4);
  const mid = color;
  const bot = mix(color, "#e7b7d8", 0.5);
  const r = rng(11);
  const stars = Array.from({ length: Math.round((w * 0.76 * h) / 2480) }, () => ({
    x: r() * w,
    y: r() * h * 0.76,
    k: (0.6 + r() * 1.5) * sc,
    o: 0.4 + r() * 0.45,
    ph: r() * 6.28,
  }));
  const sparks = Array.from({ length: Math.round((w * h) / 21000) }, () => ({
    x: 18 + r() * (w - 36),
    y: 18 + r() * h * 0.6,
    k: (4 + r() * 4) * sc,
    ph: r() * 6.28,
  }));
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.6" stopColor={mid} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
        <radialGradient id={`${uid}-m`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3d6" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${uid}-g)`} />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.k.toFixed(2)} fill="#fff6dd" opacity={(s.o * (0.7 + 0.3 * Math.sin(t / 10 + s.ph))).toFixed(2)} />
      ))}
      {sparks.map((s, i) => (
        <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${s.k.toFixed(1)})`} opacity={(0.55 + 0.35 * Math.sin(t / 12 + s.ph)).toFixed(2)}>
          <path d={SPARK} fill="#fff6dd" />
        </g>
      ))}
      <g transform={`translate(${(0.79 * w).toFixed(1)} ${(0.156 * h).toFixed(1)}) scale(${sc.toFixed(2)})`}>
        <circle r="56" fill={`url(#${uid}-m)`} />
        <path d="M4 -26A26 26 0 0 0 4 26A32 32 0 0 1 4 -26Z" fill="#fff0cf" />
      </g>
    </g>
  );
}

function Cloud({ x, y, k, o }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})`} fill="#ffffff" opacity={o}>
      <ellipse rx="34" ry="11" />
      <ellipse cx="-16" cy="-6" rx="17" ry="11" />
      <ellipse cx="10" cy="-9" rx="19" ry="13" />
    </g>
  );
}

function Garden({ color, t, uid, w, h }) {
  const sc = Math.min(w, h * 0.6) / 300;
  const fx = w / 300;
  const fy = h / 500;
  const P = (x, y) => `${(x * fx).toFixed(1)} ${(y * fy).toFixed(1)}`;
  const wide = w > h;
  const skyTop = mix(color, "#cfe9ff", 0.82);
  const skyBot = mix(color, "#fff6dc", 0.86);
  const h1 = mix(color, "#ffffff", 0.5);
  const h2 = mix(color, "#ffffff", 0.3);
  const h3 = color;
  const h4 = mix(color, "#2f6a45", 0.22);
  const r = rng(5);
  const petal = ["#ffffff", "#ffd0da", "#fff0a8", "#e5d4ff"];
  const flowers = Array.from({ length: Math.round((26 * w) / 300) }, (_, i) => ({
    x: r() * w,
    y: (392 + r() * 100) * fy,
    k: 0.7 + r() * 0.9,
    c: petal[i % petal.length],
  }));
  const bokeh = Array.from({ length: Math.round((w * h) / 21000) }, () => ({ x: r() * w, y: (40 + r() * 260) * fy, k: (6 + r() * 12) * sc, ph: r() * 6.28 }));
  const sunR = 90 * Math.sqrt(w / 300);
  const cs = wide ? 1.25 : 1;
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBot} />
        </linearGradient>
        <radialGradient id={`${uid}-s`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff7d6" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff7d6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${uid}-g)`} />
      <circle cx={0.21 * w} cy={0.14 * h} r={sunR} fill={`url(#${uid}-s)`} />
      {bokeh.map((b, i) => (
        <circle key={i} cx={b.x.toFixed(1)} cy={(b.y - Math.sin(t / 25 + b.ph) * 4).toFixed(1)} r={b.k.toFixed(1)} fill="#ffffff" opacity="0.22" />
      ))}
      <Cloud x={0.68 * w + Math.sin(t / 80) * 6} y={0.19 * h} k={cs} o="0.8" />
      <Cloud x={0.3 * w - Math.sin(t / 90) * 5} y={0.336 * h} k={0.8 * cs} o="0.7" />
      {wide && <Cloud x={0.9 * w + Math.sin(t / 100) * 5} y={0.4 * h} k={0.9} o="0.65" />}
      <path d={`M${P(0, 330)}C${P(60, 300)} ${P(120, 310)} ${P(190, 326)}C${P(240, 338)} ${P(275, 322)} ${P(300, 312)}V${h}H0Z`} fill={h1} />
      <path d={`M${P(0, 372)}C${P(70, 344)} ${P(140, 352)} ${P(205, 372)}C${P(250, 386)} ${P(280, 372)} ${P(300, 364)}V${h}H0Z`} fill={h2} />
      <path d={`M${P(0, 418)}C${P(60, 396)} ${P(130, 402)} ${P(200, 420)}C${P(245, 432)} ${P(280, 424)} ${P(300, 416)}V${h}H0Z`} fill={h3} />
      <path d={`M${P(0, 458)}C${P(80, 440)} ${P(170, 446)} ${P(300, 462)}V${h}H0Z`} fill={h4} />
      {flowers.map((f, i) => (
        <g key={i} transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) scale(${f.k.toFixed(2)})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={(Math.cos((a * Math.PI) / 180) * 3.2).toFixed(2)} cy={(Math.sin((a * Math.PI) / 180) * 3.2).toFixed(2)} r="2.4" fill={f.c} />
          ))}
          <circle r="1.7" fill="#f6c453" />
        </g>
      ))}
    </g>
  );
}

function Cream({ color, uid, w, h }) {
  const center = mix(color, "#ffffff", 0.55);
  const edge = mix(color, "#c9a97a", 0.12);
  const r = rng(3);
  const specks = Array.from({ length: Math.round((w * h) / 6800) }, () => ({ x: r() * w, y: r() * h, k: 0.6 + r() * 1.2 }));
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-g`} cx="0.5" cy="0.46" r="0.75">
          <stop offset="0" stopColor={center} />
          <stop offset="1" stopColor={edge} />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${uid}-g)`} />
      {specks.map((s, i) => (
        <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.k.toFixed(1)} fill={mix(color, "#8a6a40", 0.5)} opacity="0.07" />
      ))}
    </g>
  );
}

const SCENES = { softpink: SoftPink, night: Night, garden: Garden, cream: Cream };

function Scene({ def, color, t, uid, size, animate }) {
  const [w, h] = BG_SIZES[size];
  const P = SCENES[def.id];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }}>
      <P color={color} t={t} uid={`${uid}-${def.id}-${size[0]}`} w={w} h={h} animate={animate} />
    </svg>
  );
}

// While something animates above the background (the floating hearts), the browser has to redraw the big inline SVG on every frame, which kept the GPU busy.
// So for the animated background the finished picture is turned into a plain CSS background image once (same drawing, same look), which is cheap to redraw.
// The inline SVG is still what the server sends and what shows first; it is swapped for the image right after the page mounts.
function BakedScene({ def, color, t, uid, size, animate }) {
  const ref = useRef(null);
  const [uri, setUri] = useState(null);
  useEffect(() => {
    const svg = ref.current?.querySelector("svg");
    if (!svg) return;
    const [w, h] = BG_SIZES[size];
    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(w));
    clone.setAttribute("height", String(h));
    clone.removeAttribute("style");
    setUri(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`);
  }, []);
  if (uri) {
    return <div aria-hidden="true" style={{ width: "100%", height: "100%", backgroundImage: `url("${uri}")`, backgroundSize: "cover", backgroundPosition: "center" }} />;
  }
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <Scene def={def} color={color} t={t} uid={uid} size={size} animate={animate} />
    </div>
  );
}

// Floating hearts for the animated Soft pink background. Plain HTML elements animated with CSS transform + opacity
// (see .bg-heart in globals.css), so they run on the GPU and the big SVG behind them is never repainted.
// [left %, size px, duration s, delay s (negative = already floating), tone 0..0.5, sway px]
const RISING = [
  [6, 22, 16, -3, 0.1, 14],
  [14, 34, 21, -11, 0.35, -18],
  [24, 18, 14, -7, 0.0, 12],
  [33, 28, 19, -15, 0.25, -14],
  [43, 20, 15, -2, 0.45, 16],
  [52, 32, 22, -9, 0.15, -20],
  [61, 18, 13, -12, 0.3, 12],
  [70, 26, 18, -5, 0.05, -16],
  [79, 36, 23, -17, 0.4, 18],
  [87, 20, 15, -8, 0.2, -12],
  [94, 28, 20, -1, 0.5, 14],
];

function RisingHearts({ color, max = RISING.length }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {RISING.slice(0, max).map(([left, size, dur, delay, tone, sway], i) => (
        <span
          key={i}
          className={`bg-heart${i >= 8 ? " max-sm:hidden" : ""}`}
          style={{
            left: `${left}%`,
            width: size,
            height: size,
            animationDuration: `${dur}s`,
            animationDelay: `${delay}s`,
            "--sway": `${sway}px`,
            "--rest": `${15 + ((i * 37) % 65)}%`,
          }}
        >
          <svg viewBox="-54 -46 108 90" width="100%" height="100%" focusable="false">
            <path d={HEART_D} fill={mix(color, "#ffffff", tone)} />
            <ellipse cx="-27" cy="-23" rx="10" ry="5.5" transform="rotate(-42 -27 -23)" fill="#ffffff" opacity="0.55" />
          </svg>
        </span>
      ))}
    </div>
  );
}

// Fills its parent box (the parent needs a size).
// layout: "mobile" (portrait) | "desktop" (landscape) | "auto" (browser orientation, CSS only).
// t = optional animation tick (0 = still image).
// animate = light CSS-only motion (floating hearts on Soft pink); respects reduced motion (see globals.css).
function BackgroundBase({ id = "softpink", color, t = 0, uid = "bg", layout = "mobile", animate = false, maxHearts = 11 }) {
  const def = BACKGROUNDS.find((b) => b.id === id) || BACKGROUNDS[0];
  const c = color || def.colors[0];
  const rising = animate && def.id === "softpink";
  if (layout !== "auto") {
    const size = layout === "desktop" ? "desktop" : "mobile";
    const scene = rising ? <BakedScene key={`${def.id}-${c}-${size}`} def={def} color={c} t={t} uid={uid} size={size} animate={animate} /> : <Scene def={def} color={c} t={t} uid={uid} size={size} animate={animate} />;
    if (!rising) return scene;
    return (
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        {scene}
        <RisingHearts color={c} max={maxHearts} />
      </div>
    );
  }
  const cls = `bga-${uid}`.replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <style>{`.${cls}-m{display:block;width:100%;height:100%}.${cls}-d{display:none;width:100%;height:100%}@media (orientation:landscape){.${cls}-m{display:none}.${cls}-d{display:block}}`}</style>
      <div className={`${cls}-m`}>{rising ? <BakedScene key={`${def.id}-${c}-m`} def={def} color={c} t={t} uid={uid} size="mobile" animate={animate} /> : <Scene def={def} color={c} t={t} uid={uid} size="mobile" animate={animate} />}</div>
      <div className={`${cls}-d`}>{rising ? <BakedScene key={`${def.id}-${c}-d`} def={def} color={c} t={t} uid={uid} size="desktop" animate={animate} /> : <Scene def={def} color={c} t={t} uid={uid} size="desktop" animate={animate} />}</div>
      {rising && <RisingHearts color={c} max={maxHearts} />}
    </div>
  );
}

// Memoized: pages re-render often (e.g. every step of the /view opening animation) and this draws two full scenes.
export const Background = memo(BackgroundBase);

export default Background;
