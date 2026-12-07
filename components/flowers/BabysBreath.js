// Baby's breath (gypsophila) FILLER, drawn after the "Full" sprig of
// fillerforsvg/Baby's Breath Botanical Parts Sheet.png
//
// One self-contained export: <BabysBreathSprig color seed />
//   - base of the stem at (0,0), points up, about 330 tall and 260 wide
//   - no <defs> needed (flat fills only), deterministic (same look every render)
//   - `color` tints the blooms (white by default), `seed` changes the little twig details
// Use it behind the main flowers in a bouquet, e.g. translate + rotate + scale(0.5).

const G = {
  dark: "#3d7a2e",
  stalk: "#6aae47",
  base: "#58a03c",
  light: "#bfe08e",
  deep: "#2c5f26",
  center: "#cfe3a0",
};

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
const rnd = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const f2 = (n) => n.toFixed(2);
const poly = (pts) => `M${pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L")}Z`;
const polyline = (pts) => `M${pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L")}`;

// ---------------------------------------------------------------------------------------------
// Ruffled outline: `lobes` rounded bumps separated by small notches (like the frilly petal rims of the sheet)
function scallop(rx, ry, lobes, depth = 0.15, rot = 0, seed = 0, per = 6) {
  const N = lobes * per;
  const pts = [];
  for (let k = 0; k < N; k++) {
    const t = (k / N) * Math.PI * 2;
    const bump = Math.abs(Math.sin((lobes * t) / 2 + rot));
    const j = 1 + (rnd(seed * 7 + Math.floor(k / per)) - 0.5) * 0.16;
    const m = (1 - depth + depth * bump) * j;
    pts.push([rx * m * Math.cos(t), ry * m * Math.sin(t)]);
  }
  return poly(pts);
}

function Sepal({ x = 0, y = 0, rot = 0, L = 8, W = 2 }) {
  const d = `M0 0C${f2(W)} ${f2(-L * 0.25)} ${f2(W * 0.9)} ${f2(-L * 0.75)} 0 ${f2(-L)}C${f2(-W * 0.9)} ${f2(-L * 0.75)} ${f2(-W)} ${f2(-L * 0.25)} 0 0Z`;
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})`}>
      <path d={d} fill={G.base} stroke={G.dark} strokeWidth="0.4" strokeOpacity="0.7" strokeLinejoin="round" />
      <path d={`M0 -0.8L0 ${f2(-L * 0.78)}`} stroke={G.light} strokeWidth="0.45" strokeOpacity="0.8" strokeLinecap="round" fill="none" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// One tiny ruffled bloom. Designed at radius ~14, stem arrives from below (+y). kind: "face" | "side" | "bud"
function Bloom({ color, kind, rot = 0, seed = 0 }) {
  const edge = mix(color, "#74708c", 0.58);
  const rim = mix(color, "#c9a8dc", 0.5);
  const under = mix(color, "#c3c9da", 0.26);
  const mid = mix(color, "#e6e9f1", 0.22);
  const fold = mix(color, "#8db57a", 0.5);
  const sd = seed * 3;

  if (kind === "bud") {
    return (
      <g transform={`rotate(${f2(rot)})`}>
        <Sepal x={-3} y={4} rot={-28} L={13} W={3} />
        <Sepal x={3} y={4} rot={28} L={13} W={3} />
        <g transform="translate(0 -3)">
          <path d={scallop(8.4, 10.4, 5, 0.12, 0.3, sd)} fill={under} stroke={edge} strokeWidth="0.7" strokeOpacity="0.7" strokeLinejoin="round" />
          <path d={scallop(6.2, 8.4, 5, 0.1, 1.1, sd + 1)} fill={color} stroke={rim} strokeWidth="0.6" strokeOpacity="0.6" strokeLinejoin="round" />
          <path d="M-1 6C-2.4 2 -2 -2 0.6 -6" stroke={fold} strokeWidth="0.4" strokeOpacity="0.5" fill="none" strokeLinecap="round" />
        </g>
        <path d="M-3.4 5C-3.6 8.5 -2 11 0 12.2C2 11 3.6 8.5 3.4 5Z" fill={G.base} stroke={G.dark} strokeWidth="0.45" strokeOpacity="0.75" strokeLinejoin="round" />
      </g>
    );
  }

  if (kind === "side") {
    return (
      <g transform={`rotate(${f2(rot)})`}>
        <Sepal x={-2.6} y={7} rot={-62} L={9} W={2.2} />
        <Sepal x={2.6} y={7} rot={62} L={9} W={2.2} />
        <path d="M-4.4 3.6C-4.4 8 -2.4 11.6 0 13C2.4 11.6 4.4 8 4.4 3.6Z" fill={G.base} stroke={G.dark} strokeWidth="0.45" strokeOpacity="0.75" strokeLinejoin="round" />
        <g transform="translate(0 -2.4)">
          <path d={scallop(14.2, 8.2, 9, 0.17, 0.2, sd)} fill={under} stroke={edge} strokeWidth="0.75" strokeOpacity="0.75" strokeLinejoin="round" />
          <g transform="translate(-0.6 -2.2)">
            <path d={scallop(11.6, 7.2, 8, 0.16, 0.9, sd + 1)} fill={mid} stroke={edge} strokeWidth="0.6" strokeOpacity="0.6" strokeLinejoin="round" />
          </g>
          <g transform="translate(0.8 -5.4)">
            <path d={scallop(8.6, 5.4, 6, 0.15, 0.4, sd + 2)} fill={color} stroke={rim} strokeWidth="0.6" strokeOpacity="0.65" strokeLinejoin="round" />
          </g>
          <path d="M-7 3.4C-4 1.6 -1 2.8 1 5" stroke={fold} strokeWidth="0.4" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
          <path d="M3 4C5.5 1.8 8 2 10 3.6" stroke={fold} strokeWidth="0.4" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
        </g>
      </g>
    );
  }

  // face: looking straight into the flower
  const folds = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    return `M${f2(Math.cos(a) * 1.9)} ${f2(Math.sin(a) * 1.9)}L${f2(Math.cos(a) * 8.6)} ${f2(Math.sin(a) * 8.6)}`;
  });
  return (
    <g transform={`rotate(${f2(rot)})`}>
      <ellipse cx="0" cy="11" rx="4.4" ry="3.4" fill={G.base} stroke={G.dark} strokeWidth="0.4" strokeOpacity="0.7" />
      <path d={scallop(14, 12.6, 9, 0.17, rot * 0.02, sd)} fill={under} stroke={edge} strokeWidth="0.75" strokeOpacity="0.75" strokeLinejoin="round" />
      <path d={scallop(11, 10, 8, 0.15, 0.8, sd + 1)} fill={mid} stroke={rim} strokeWidth="0.6" strokeOpacity="0.55" strokeLinejoin="round" />
      <path d={scallop(7.6, 7, 7, 0.14, 0.3, sd + 2)} fill={color} stroke={rim} strokeWidth="0.5" strokeOpacity="0.5" strokeLinejoin="round" />
      <path d={folds.join("")} stroke={fold} strokeWidth="0.4" strokeOpacity="0.45" fill="none" strokeLinecap="round" />
      <circle cx="0" cy="0" r="1.9" fill={G.center} stroke={G.base} strokeWidth="0.3" strokeOpacity="0.6" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Branch skeleton. Angles are in degrees from vertical (+ = right), y grows downward.
function growSprig(seed) {
  const segs = [];
  const heads = [];
  const bracts = [];
  let n = 0;
  const R = () => rnd(n++ * 1.7 + seed * 13.1 + 5);
  const toRad = (d) => (d * Math.PI) / 180;

  const add = (x, y, cx, cy, ex, ey, w0, w1) => segs.push({ x, y, cx, cy, ex, ey, w0, w1 });

  const pickKind = () => {
    const r = R();
    return r < 0.5 ? "side" : r < 0.8 ? "face" : "bud";
  };

  // small twig: forks once, ends in blooms
  const twig = (x, y, a, len, w, d) => {
    const bend = (R() - 0.5) * 0.5;
    const a1 = a + bend;
    const ex = x + Math.sin(a1) * len;
    const ey = y - Math.cos(a1) * len;
    const cx = x + Math.sin(a + bend * 0.3) * len * 0.55;
    const cy = y - Math.cos(a + bend * 0.3) * len * 0.55;
    add(x, y, cx, cy, ex, ey, w, Math.max(0.9, w * 0.68));
    if (d <= 0) {
      heads.push({ x: ex, y: ey, rot: (a1 * 180) / Math.PI + (R() - 0.5) * 50, kind: pickKind(), s: 0.88 + 0.26 * R(), seed: n });
      return;
    }
    const t = 0.5 + 0.2 * R();
    const m = 1 - t;
    const fx = m * m * x + 2 * m * t * cx + t * t * ex;
    const fy = m * m * y + 2 * m * t * cy + t * t * ey;
    const side = R() > 0.5 ? 1 : -1;
    twig(fx, fy, a1 + side * (0.55 + 0.25 * R()), len * (0.5 + 0.15 * R()), w * 0.7, d - 1);
    twig(ex, ey, a1 + (R() - 0.5) * 0.35, len * (0.5 + 0.1 * R()), w * 0.7, d - 1);
    bracts.push({ x: fx, y: fy, rot: (a1 * 180) / Math.PI, L: 5.5 });
  };

  const cluster = (hx, hy, base, spread, count, len) => {
    for (let i = 0; i < count; i++) {
      const f = count > 1 ? i / (count - 1) - 0.5 : 0;
      const a = toRad(base + spread * f) + (R() - 0.5) * 0.2;
      twig(hx, hy, a, len * (0.8 + 0.4 * R()), 3, 1);
    }
    bracts.push({ x: hx, y: hy, rot: base - 20, L: 8 }, { x: hx, y: hy, rot: base + 25, L: 7 });
  };

  // main stem (three chained pieces)
  add(0, 0, -3, -42, 3, -96, 6.6, 5.4);
  add(3, -96, 9, -140, 7, -190, 5.4, 4.4);
  add(7, -190, 1, -232, -10, -276, 4.4, 3.2);

  // lower-left branch -> big left cluster
  add(1, -70, -30, -98, -72, -134, 4.2, 3);
  bracts.push({ x: 1, y: -70, rot: -50, L: 9 });
  cluster(-72, -134, -55, 175, 8, 40);

  // right branch -> right cluster
  add(6, -150, 36, -166, 70, -214, 4, 2.9);
  bracts.push({ x: 6, y: -150, rot: 55, L: 9 });
  cluster(70, -214, 28, 150, 8, 38);

  // small upper-left side branch
  add(4, -222, -26, -242, -52, -250, 3, 2.4);
  cluster(-52, -250, -50, 110, 4, 32);

  // top of the stem
  cluster(-10, -276, -5, 160, 7, 36);

  return { segs, heads, bracts };
}

function taper(seg) {
  const N = 8;
  const L = [];
  const Rr = [];
  const C = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const m = 1 - t;
    const x = m * m * seg.x + 2 * m * t * seg.cx + t * t * seg.ex;
    const y = m * m * seg.y + 2 * m * t * seg.cy + t * t * seg.ey;
    const dx = 2 * m * (seg.cx - seg.x) + 2 * t * (seg.ex - seg.cx);
    const dy = 2 * m * (seg.cy - seg.y) + 2 * t * (seg.ey - seg.cy);
    const len = Math.hypot(dx, dy) || 1;
    const w = (seg.w0 + (seg.w1 - seg.w0) * t) / 2;
    L.push([x - (-dy / len) * w, y - (dx / len) * w]);
    Rr.push([x + (-dy / len) * w, y + (dx / len) * w]);
    C.push([x, y]);
  }
  return { d: poly([...L, ...[...Rr].reverse()]), c: polyline(C) };
}

// ---------------------------------------------------------------------------------------------
export function BabysBreathSprig({ color = "#ffffff", seed = 1 }) {
  const { segs, heads, bracts } = growSprig(seed);
  const sorted = [...heads].sort((a, b) => b.y - a.y);
  return (
    <g>
      {segs.map((s, i) => {
        const t = taper(s);
        return (
          <g key={`s${i}`}>
            <circle cx={f2(s.x)} cy={f2(s.y)} r={f2(s.w0 / 2)} fill={G.stalk} />
            <path d={t.d} fill={G.stalk} stroke={G.dark} strokeWidth="0.3" strokeOpacity="0.45" strokeLinejoin="round" />
            <path d={t.c} stroke={G.light} strokeWidth={Math.max(0.4, s.w0 * 0.2)} strokeOpacity="0.75" fill="none" strokeLinecap="round" transform="translate(-0.4 0)" />
          </g>
        );
      })}
      {bracts.map((b, i) => (
        <Sepal key={`b${i}`} x={b.x} y={b.y} rot={b.rot} L={b.L} W={b.L * 0.2} />
      ))}
      {sorted.map((h, i) => (
        <g key={`h${i}`} transform={`translate(${f2(h.x)} ${f2(h.y)}) scale(${f2(0.82 * h.s)})`}>
          <Bloom color={color} kind={h.kind} rot={h.rot} seed={h.seed} />
        </g>
      ))}
    </g>
  );
}

export default BabysBreathSprig;
