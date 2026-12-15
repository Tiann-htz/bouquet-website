// Letter ENVELOPE, drawn after the "Lavender Envelope Craft Template Sheet" of
// envelopeforsvg/ (pattern only, wax seal lock only, no cartoons).
//
// One self-contained export: <Envelope color seed open letter id />
//   - origin = centre of the envelope body, body is 300 wide x 200 tall (x -150..150, y -100..100)
//   - `color`  main envelope color; pale / light / deep / rim tones and the pattern accent are derived from it
//   - `open`   0 = closed (flap down, wax seal on the flap tip), 1 = open (flap up). A number 0..1 works too,
//              so the flap can be animated later (it mirrors around the top edge with scaleY)
//   - `letter` 0..1, how far the letter card slides up out of the pocket (only visible when open)
//   - `id`     unique id for the clipPath, if you show more than one envelope on the same page
//   - `seed`   only nudges small things in the pattern
//   - `variant` pattern from the PNG sheets: "lavender" (default), "magnolia", "rose", "floral" or "valentine" (more sheets are added one by one)
// Parts are exported separately so they can be moved or animated later:
//   EnvelopeBack, EnvelopeFlap, EnvelopePocket, EnvelopePattern, LetterCard, WaxSeal
// Light comes from the upper left, shade at the lower right (same as the flowers and fillers).

import Lavender from "@/components/flowers/Lavender";
import MagnoliaPattern from "@/components/EnvelopeMagnolia";
import RosePattern from "@/components/EnvelopeRose";
import FloralPattern from "@/components/EnvelopeFloral";
import ValentinePattern from "@/components/EnvelopeValentine";

function hexRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  t = Math.min(1, Math.max(0, t));
  const A = hexRgb(a);
  const B = hexRgb(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
// same hue as `color`, but richer and darker (used for the sprigs, blossoms and the wax seal)
function accentOf(color) {
  const [r, g, b] = hexRgb(color).map((v) => v / 255);
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  let h = 0;
  const d = mx - mn;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l0 = (mx + mn) / 2;
  const s0 = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0;
  const s = Math.min(0.62, Math.max(0.42, s0));
  const l = 0.54;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r1, g1, b1] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6];
  const hx = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${hx(r1)}${hx(g1)}${hx(b1)}`;
}
const rnd = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const f2 = (n) => n.toFixed(2);
const fmt = (p) => `${f2(p[0])} ${f2(p[1])}`;
const poly = (pts) => `M${pts.map(fmt).join("L")}Z`;

export function palette(color) {
  return {
    pale: mix(color, "#ffffff", 0.82),
    light: mix(color, "#ffffff", 0.55),
    mid: color,
    deep: mix(color, "#000000", 0.2),
    rim: mix(color, "#000000", 0.45),
    accent: accentOf(color),
  };
}

const HW = 150;
const HH = 100;
const RX = 7;
const FLAP_D = 92; // how far the closed flap reaches down from the top edge

// ---------------------------------------------------------------------------------------------
// Inside back of the envelope (what you see above the pocket when it is open)
export function EnvelopeBack({ p }) {
  return (
    <g>
      <rect x={-HW} y={-HH} width={HW * 2} height={HH * 2} rx={RX} fill={mix(p.light, p.pale, 0.35)} />
      <path d={`M${-HW} -100H${HW}V-40H${-HW}Z`} fill={p.rim} opacity="0.1" />
      <path d={`M${-HW} -100H${HW}V-88H${-HW}Z`} fill={p.rim} opacity="0.12" />
      <rect x={-HW} y={-HH} width={HW * 2} height={HH * 2} rx={RX} fill="none" stroke={p.rim} strokeWidth="1.1" strokeOpacity="0.75" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Letter card: the SAME paper as the real letter card in the bouquet view (.letter-paper in app/globals.css):
// #fffefb base, two soft fold creases at 1/3 and 2/3, a warm vignette toward the edges, paper grain, a white inner
// edge and a warm gray shadow (not tinted by the envelope color). Origin = centre of the card.
export function LetterCard({ p, y = 0 }) {
  const w = 244;
  const h = 152;
  const x0 = -w / 2;
  const y0 = -h / 2;
  const rx = 4;
  const crease = (t) => y0 + h * t - 10; // 20 units tall band centred on the fold
  return (
    <g transform={`translate(0 ${f2(y)})`}>
      <defs>
        <clipPath id="lc-clip">
          <rect x={x0} y={y0} width={w} height={h} rx={rx} />
        </clipPath>
        <linearGradient id="lc-fold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#786446" stopOpacity="0" />
          <stop offset="0.45" stopColor="#786446" stopOpacity="0.04" />
          <stop offset="0.5" stopColor="#786446" stopOpacity="0.14" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="lc-vig" cx="0.5" cy="0.5" r="0.7071">
          <stop offset="0.55" stopColor="#826941" stopOpacity="0" />
          <stop offset="1" stopColor="#826941" stopOpacity="0.09" />
        </radialGradient>
        <pattern id="lc-grain" width="240" height="240" patternUnits="userSpaceOnUse">
          <image href="/paper-noise.svg" width="240" height="240" />
        </pattern>
      </defs>
      <rect x={x0 + 1.5} y={y0 + 3.5} width={w} height={h} rx={rx} fill="#3c3228" opacity="0.2" />
      <rect x={x0} y={y0} width={w} height={h} rx={rx} fill="#fffefb" />
      <g clipPath="url(#lc-clip)">
        <rect x={x0} y={crease(1 / 3)} width={w} height="20" fill="url(#lc-fold)" />
        <rect x={x0} y={crease(2 / 3)} width={w} height="20" fill="url(#lc-fold)" />
        <rect x={x0} y={y0} width={w} height={h} fill="url(#lc-vig)" />
        <rect x={x0} y={y0} width={w} height={h} fill="url(#lc-grain)" />
      </g>
      <rect x={x0 + 0.5} y={y0 + 0.5} width={w - 1} height={h - 1} rx={rx} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1" />
      <rect x={x0} y={y0} width={w} height={h} rx={rx} fill="none" stroke="#3c3228" strokeWidth="0.5" strokeOpacity="0.1" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Pattern pieces
function Blossom({ x, y, r = 9, rot = 0, p, tone = 0 }) {
  const petal = mix(p.accent, "#ffffff", 0.28 + tone * 0.12);
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`rotate(${i * 72})`}>
          <ellipse cx="0" cy={-r * 0.62} rx={r * 0.5} ry={r * 0.64} fill={petal} />
          <ellipse cx={-r * 0.1} cy={-r * 0.72} rx={r * 0.26} ry={r * 0.34} fill="#ffffff" opacity="0.32" />
          <ellipse cx={r * 0.12} cy={-r * 0.5} rx={r * 0.3} ry={r * 0.4} fill={p.rim} opacity="0.12" />
          <ellipse cx="0" cy={-r * 0.62} rx={r * 0.5} ry={r * 0.64} fill="none" stroke={p.rim} strokeWidth="0.4" strokeOpacity="0.5" />
        </g>
      ))}
      <circle cx="0" cy="0" r={r * 0.26} fill={mix(p.accent, "#ffffff", 0.8)} stroke={p.rim} strokeWidth="0.35" strokeOpacity="0.5" />
      <circle cx={-r * 0.06} cy={-r * 0.06} r={r * 0.1} fill="#ffffff" opacity="0.8" />
    </g>
  );
}

const GRAY = { base: "#a9b1ae", light: "#cdd3d1", dark: "#7d8885" };
function GrayLeaf({ x, y, rot = 0, L = 30, W = 7 }) {
  const d = `M0 0Q${W} ${-L * 0.45} 0 ${-L}Q${-W} ${-L * 0.45} 0 0Z`;
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})`}>
      <path d={d} fill={GRAY.base} />
      <path d={`M0 0Q${-W} ${-L * 0.45} 0 ${-L}Z`} fill={GRAY.light} opacity="0.55" />
      <path d={`M0 0Q${W} ${-L * 0.45} 0 ${-L}Z`} fill={GRAY.dark} opacity="0.25" />
      <path d={`M0 -1L0 ${-L * 0.82}`} stroke={GRAY.light} strokeWidth="0.5" strokeOpacity="0.8" fill="none" strokeLinecap="round" />
      <path d={d} fill="none" stroke={GRAY.dark} strokeWidth="0.5" strokeOpacity="0.6" strokeLinejoin="round" />
    </g>
  );
}

// small curved stem with tiny buds, for the airy filler twigs
function Twig({ x, y, rot = 0, L = 40, p }) {
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})`}>
      <path d={`M0 0Q${L * 0.2} ${-L * 0.5} ${L * 0.05} ${-L}`} stroke={GRAY.dark} strokeWidth="0.8" strokeOpacity="0.7" fill="none" strokeLinecap="round" />
      {[0.35, 0.55, 0.78].map((t, i) => (
        <circle key={i} cx={f2(L * 0.12 * (i % 2 ? 1 : -1) + L * 0.1 * t)} cy={f2(-L * t)} r="2" fill={p.accent} opacity="0.85" />
      ))}
      <circle cx={f2(L * 0.05)} cy={f2(-L)} r="2.4" fill={mix(p.accent, "#ffffff", 0.3)} />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// The flower / leaf pattern, drawn inside the body rectangle (clipped by the caller)
export function EnvelopePattern({ p, seed = 1, variant = "lavender", baked = false }) {
  if (variant === "magnolia") return <MagnoliaPattern p={p} seed={seed} />;
  // The rose pattern is ~11,700 SVG nodes (a full Rose flower copied ~16 times), far too heavy for a phone, and it never changes
  // (fixed color, seed 1). With `baked` (the gift page) it is drawn as ONE image instead (public/envelopes/rose-pattern.webp, 900x600, ~54 KB).
  // To re-make it (if RosePattern or the rose envelope color changes): render <RosePattern p={palette("#f9c6d3")} seed={1} /> in an <svg viewBox="-150 -100 300 200">
  // at 900x600 on a transparent page, screenshot it with a transparent background, convert to WebP (sharp, quality 88, alpha 100) and replace that file.
  if (variant === "rose") {
    return baked ? (
      <image href="/envelopes/rose-pattern.webp" x={-HW} y={-HH} width={HW * 2} height={HH * 2} preserveAspectRatio="none" decoding="async" />
    ) : (
      <RosePattern p={p} seed={seed} />
    );
  }
  if (variant === "floral") return <FloralPattern />;
  if (variant === "valentine") return <ValentinePattern />;
  // The lavender pattern is ~8,400 SVG nodes (4 Lavender sprigs), also fixed (color #b9a2e0, seed 1). On the gift page (`baked`) it is ONE image:
  // public/envelopes/lavender-pattern.webp (900x600). Re-make it the same way as the rose one, with <EnvelopePattern p={palette("#b9a2e0")} seed={1} variant="lavender" />.
  if (baked && seed === 1) {
    return <image href="/envelopes/lavender-pattern.webp" x={-HW} y={-HH} width={HW * 2} height={HH * 2} preserveAspectRatio="none" decoding="async" />;
  }
  const j = (m, a) => (rnd(seed * 3.7 + m) - 0.5) * a;
  return (
    <g>
      {/* soft watercolor washes */}
      <ellipse cx="-62" cy="-58" rx="64" ry="30" fill={p.light} opacity="0.2" />
      <ellipse cx="86" cy="36" rx="58" ry="34" fill={p.light} opacity="0.18" />
      <ellipse cx="-96" cy="52" rx="40" ry="46" fill={p.light} opacity="0.2" />
      <ellipse cx="20" cy="-8" rx="46" ry="22" fill={p.pale} opacity="0.5" />
      {/* tiny dots */}
      {[[-38, -64, 3.6], [34, -70, 2.6], [-70, 8, 2.4], [66, 8, 3.2], [14, 70, 3], [-24, 30, 2]].map(([x, y, r], i) => (
        <circle key={i} cx={x + j(i, 4)} cy={y + j(i + 9, 4)} r={r} fill={p.light} opacity="0.55" />
      ))}

      {/* bottom-left corner: lavender sprigs, blossoms and gray leaves */}
      <GrayLeaf x={-46} y={98} rot={52 + j(1, 8)} L={40} W={8} />
      <GrayLeaf x={-34} y={98} rot={74 + j(2, 8)} L={34} W={7} />
      <GrayLeaf x={-64} y={96} rot={34 + j(3, 8)} L={36} W={7} />
      <Twig x={-8} y={99} rot={36 + j(4, 6)} L={34} p={p} />
      <g transform={`translate(-80 101) rotate(${f2(-3 + j(5, 6))}) scale(0.33)`}>
        <Lavender color={p.accent} seed={seed} />
      </g>
      <g transform={`translate(-56 102) rotate(${f2(15 + j(6, 6))}) scale(0.26)`}>
        <Lavender color={p.accent} seed={seed + 1} flip />
      </g>
      <Blossom x={-90} y={80} r={11} rot={10} p={p} />
      <Blossom x={-76} y={90} r={7} rot={40} p={p} tone={1} />

      {/* top-right corner (shows when the flap is open): blossoms with gray leaves */}
      <GrayLeaf x={96} y={-82} rot={196 + j(7, 8)} L={34} W={7} />
      <GrayLeaf x={100} y={-70} rot={150 + j(8, 8)} L={36} W={7} />
      <GrayLeaf x={84} y={-88} rot={228 + j(9, 8)} L={30} W={6} />
      <Blossom x={96} y={-76} r={11} rot={20} p={p} />
      <Blossom x={76} y={-72} r={8} rot={50} p={p} tone={1} />
      <Blossom x={88} y={-54} r={6.5} rot={80} p={p} tone={2} />

      {/* middle and right edge: a few more blossoms so the pocket is not empty */}
      <g transform={`translate(98 101) rotate(${f2(12 + j(10, 6))}) scale(0.2)`}>
        <Lavender color={p.accent} seed={seed + 2} flip />
      </g>
      <GrayLeaf x={72} y={100} rot={-30 + j(11, 8)} L={28} W={6} />
      <Blossom x={64} y={80} r={8} rot={25} p={p} tone={1} />
      <Blossom x={84} y={62} r={6.5} rot={60} p={p} tone={2} />
      <Twig x={46} y={100} rot={-24 + j(12, 6)} L={30} p={p} />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Front pocket: patterned front, two darker side flaps, soft outline.
export function EnvelopePocket({ p, seed = 1, id = "env", pattern = true, variant = "lavender", baked = false }) {
  const clip = `${id}-body`;
  const L = `M${-HW} ${-HH}L${-118} -80V${HH}H${-HW}Z`;
  const R = `M${HW} ${-HH}L${118} -80V${HH}H${HW}Z`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect x={-HW} y={-HH} width={HW * 2} height={HH * 2} rx={RX} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect x={-HW} y={-HH} width={HW * 2} height={HH * 2} fill={variant !== "lavender" ? mix(p.mid, p.light, 0.5) : mix(p.pale, "#ffffff", 0.55)} />
        {pattern && <EnvelopePattern p={p} seed={seed} variant={variant} baked={baked} />}
        {/* side flaps */}
        <path d={L} fill={mix(p.light, p.pale, 0.4)} />
        <path d={L} fill="#ffffff" opacity="0.18" />
        <path d={R} fill={p.light} />
        <path d={R} fill={p.rim} opacity="0.1" />
        <path d={`M-118 -80V${HH}`} stroke={p.rim} strokeWidth="0.9" strokeOpacity="0.55" fill="none" />
        <path d={`M118 -80V${HH}`} stroke={p.rim} strokeWidth="0.9" strokeOpacity="0.55" fill="none" />
        <path d={`M-148 -96L-120 -80`} stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.55" fill="none" strokeLinecap="round" />
        <path d={`M${-HW} -100L-118 -80`} stroke={p.rim} strokeWidth="0.8" strokeOpacity="0.5" fill="none" />
        <path d={`M${HW} -100L118 -80`} stroke={p.rim} strokeWidth="0.8" strokeOpacity="0.5" fill="none" />
        {/* paper shade toward the lower right */}
        <path d={`M${HW} 40V${HH}H20Z`} fill={p.rim} opacity="0.07" />
        <path d={`M${-HW} ${HH - 5}H${HW}V${HH}H${-HW}Z`} fill={p.rim} opacity="0.1" />
      </g>
      <rect x={-HW} y={-HH} width={HW * 2} height={HH * 2} rx={RX} fill="none" stroke={p.rim} strokeWidth="1.1" strokeOpacity="0.75" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Flap, drawn closed (pointing down). The caller mirrors it with scaleY around the top edge to open it.
// `inside` = we are looking at the inner side of the flap (open): paler, with a shadow near the fold.
export function EnvelopeFlap({ p, inside = false }) {
  const tip = -100 + FLAP_D;
  const shape = `M${-HW} -100L-10.5 ${tip - 4}Q0 ${tip + 2} 10.5 ${tip - 4}L${HW} -100Z`;
  const left = `M${-HW} -100L-10.5 ${tip - 4}Q-3 ${tip - 1} 0 ${tip}V-100Z`;
  const right = `M0 -100V${tip}Q3 ${tip - 1} 10.5 ${tip - 4}L${HW} -100Z`;
  return (
    <g>
      {!inside && <path d={shape} fill={p.rim} opacity="0.14" transform="translate(0 4)" />}
      <path d={shape} fill={inside ? mix(p.light, p.pale, 0.55) : p.light} />
      <path d={left} fill={p.pale} opacity={inside ? 0.25 : 0.32} />
      <path d={right} fill={p.rim} opacity={inside ? 0.06 : 0.08} />
      {inside && <path d={`M${-HW} -100H${HW}L${HW - 22} -78H${-HW + 22}Z`} fill={p.rim} opacity="0.12" />}
      <path d={`M${-HW + 2} -98L-9 ${tip - 6}`} stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.6" fill="none" strokeLinecap="round" />
      <path d={`M${-HW} -100H${HW}`} stroke={p.rim} strokeWidth="0.8" strokeOpacity="0.45" />
      <path d={shape} fill="none" stroke={p.rim} strokeWidth="1.1" strokeOpacity="0.75" strokeLinejoin="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Wax seal: scalloped disc with an embossed sprig. Origin = centre of the seal.
export function WaxSeal({ p, r = 27 }) {
  const wax = mix(p.accent, "#000000", 0.05);
  const pts = [];
  const N = 72;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    const rr = r * (1 + 0.05 * Math.cos(a * 11) + 0.02 * Math.cos(a * 5 + 1));
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  const edge = poly(pts);
  const emboss = mix(wax, "#ffffff", 0.3);
  // one small leaf leaning out to one side (side = 1 right, -1 left), base on the stem at (0, y)
  const leaf = (y, side) => `M0 ${y}Q${side * 5} ${y - 1} ${side * 7.5} ${y - 7}Q${side * 1.5} ${y - 7} 0 ${y}Z`;
  return (
    <g>
      <path d={edge} fill={p.rim} opacity="0.3" transform="translate(1.6 2.6)" />
      <path d={edge} fill={wax} />
      <path d={edge} fill="#ffffff" opacity="0.14" transform="translate(-1 -1.2) scale(0.97)" />
      <circle cx="0" cy="0" r={r * 0.78} fill={mix(wax, "#000000", 0.12)} />
      <circle cx="0" cy="0" r={r * 0.74} fill={mix(wax, "#ffffff", 0.14)} stroke={p.rim} strokeWidth="0.6" strokeOpacity="0.6" />
      <path d={`M${-r * 0.6} ${-r * 0.2}A${r * 0.66} ${r * 0.66} 0 0 1 ${-r * 0.1} ${-r * 0.68}`} stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
      <path d={`M${r * 0.62} ${r * 0.16}A${r * 0.66} ${r * 0.66} 0 0 1 ${r * 0.12} ${r * 0.66}`} stroke={p.rim} strokeWidth="1.6" strokeOpacity="0.28" fill="none" strokeLinecap="round" />
      {/* embossed sprig: shadow first, then the raised shape */}
      {[
        { dx: 0.8, dy: 0.9, c: p.rim, o: 0.45 },
        { dx: 0, dy: 0, c: emboss, o: 1 },
      ].map((l, i) => (
        <g key={i} transform={`translate(${l.dx} ${l.dy}) scale(${r / 22})`} opacity={l.o}>
          <path d="M0 11Q0.5 2 0 -9" stroke={l.c} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d={leaf(7, 1)} fill={l.c} />
          <path d={leaf(7, -1)} fill={l.c} />
          <path d={leaf(1, 1)} fill={l.c} />
          <path d={leaf(1, -1)} fill={l.c} />
          <path d={leaf(-5, 1)} fill={l.c} />
          <path d={leaf(-5, -1)} fill={l.c} />
          <ellipse cx="0" cy="-11.5" rx="1.7" ry="2.6" fill={l.c} />
        </g>
      ))}
      <path d={edge} fill="none" stroke={p.rim} strokeWidth="0.7" strokeOpacity="0.6" strokeLinejoin="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
export function Envelope({ color = "#b9a2e0", seed = 1, open = 0, letter = 0, id = "env", pattern = true, variant = "lavender" }) {
  const p = palette(color);
  const t = Math.min(1, Math.max(0, open === true ? 1 : open === false ? 0 : Number(open) || 0));
  const s = Math.cos(Math.PI * t); // 1 = flap closed (down), -1 = flap open (up)
  const flapUp = t > 0.5;
  const apexY = -100 + FLAP_D * s;
  const lt = Math.min(1, Math.max(0, letter));
  const flap = (
    <g transform={`translate(0 -100) scale(1 ${f2(s)}) translate(0 100)`}>
      <EnvelopeFlap p={p} inside={flapUp} />
    </g>
  );
  return (
    <g>
      <EnvelopeBack p={p} />
      {flapUp && flap}
      {t > 0.3 && <LetterCard p={p} y={-lt * 122} />}
      <EnvelopePocket p={p} seed={seed} id={id} pattern={pattern} variant={variant} />
      {!flapUp && flap}
      {/* the wax seal is on the OUTER side of the flap, so it is hidden once the flap is open */}
      {!flapUp && (
        <g transform={`translate(0 ${f2(apexY - 2)})`}>
          <WaxSeal p={p} />
        </g>
      )}
    </g>
  );
}

export default Envelope;
