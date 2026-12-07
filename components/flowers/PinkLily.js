// Pink Lily FILLER sprig, drawn after the "Full" lily of
// fillerforsvg/Pink Lily Botanical Parts Sheet.png
//
// One self-contained export: <PinkLily color seed flip />
//   - base of the stem at (0,0), points up, about 340 tall and 240 wide
//   - one open lily on top (3 petals + 3 sepals with curled tips, brown anthers, one pistil),
//     a closed bud on a short side stalk, and dark green lance leaves up the stem
//   - flat fills only (no <defs>), deterministic: `seed` only nudges angles and sizes a little
//   - `color` is the main pink; the pale, light and deep tones are derived from it
//   - `flip` mirrors the sprig so two of them can frame a bouquet
// Use it behind or beside the main flowers, e.g. translate + rotate + scale(0.4).

const G = {
  base: "#5d8a3a",
  dark: "#2f5420",
  leaf: "#44732c",
  leaf2: "#527f33",
  light: "#86a850",
  pale: "#b4d089",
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
const fmt = (p) => `${f2(p[0])} ${f2(p[1])}`;
const poly = (pts) => `M${pts.map(fmt).join("L")}Z`;
const polyline = (pts) => `M${pts.map(fmt).join("L")}`;

function palette(color) {
  return {
    pale: mix(color, "#ffffff", 0.62),
    light: mix(color, "#ffffff", 0.3),
    mid: color,
    deep: mix(color, "#c23b64", 0.5),
    rim: mix(color, "#8f2a4c", 0.6),
  };
}

// ---------------------------------------------------------------------------------------------
// Tepal (petal or sepal): pointed oval from (0,0) pointing up. bend curls the tip sideways.
function Tepal({ rot = 0, L = 110, W = 30, bend = 0, fill, p, spots = false, sd = 1 }) {
  const N = 22;
  const lp = [];
  const rp = [];
  const mid = [];
  const hw = (t) => W * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.8);
  const mx = (t) => bend * t * t;
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    lp.push([mx(t) - hw(t), -L * t]);
    rp.push([mx(t) + hw(t), -L * t]);
    mid.push([mx(t), -L * t]);
  }
  const outline = poly([...lp, ...[...rp].reverse()]);
  // darker pink streak down the centre, fading before the tip
  const sl = [];
  const sr = [];
  for (let k = 1; k <= 17; k++) {
    const t = k / N;
    const w = hw(t) * 0.32;
    sl.push([mx(t) - w, -L * t]);
    sr.push([mx(t) + w, -L * t]);
  }
  const side = (s) => {
    const out = [];
    for (let k = 3; k <= 16; k++) {
      const t = k / N;
      out.push([mx(t) + s * hw(t) * 0.52, -L * t]);
    }
    return out;
  };
  return (
    <g transform={`rotate(${f2(rot)})`}>
      <path d={outline} fill={fill} />
      <path d={poly([...lp.slice(0, 13), ...mid.slice(0, 13).reverse()])} fill={p.pale} opacity="0.3" />
      <path d={poly([...rp.slice(0, 20), ...mid.slice(0, 20).reverse()])} fill={p.rim} opacity="0.12" />
      <path d={poly([...sl, ...[...sr].reverse()])} fill={p.deep} opacity="0.22" />
      <path d={poly([...lp.slice(15), ...[...rp.slice(15)].reverse()])} fill={p.pale} opacity="0.4" />
      <path d={poly([...lp.slice(0, 4), ...[...rp.slice(0, 4)].reverse()])} fill={G.light} opacity="0.9" />
      <path d={polyline(mid.slice(1, 18))} stroke={p.rim} strokeWidth="0.7" strokeOpacity="0.45" fill="none" strokeLinecap="round" />
      <path d={polyline(side(-1))} stroke={p.rim} strokeWidth="0.45" strokeOpacity="0.3" fill="none" strokeLinecap="round" />
      <path d={polyline(side(1))} stroke={p.rim} strokeWidth="0.45" strokeOpacity="0.3" fill="none" strokeLinecap="round" />
      {spots &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const t = 0.16 + rnd(sd * 3.1 + i) * 0.24;
          const o = (rnd(sd * 7.7 + i * 1.3) - 0.5) * 1.2;
          return <circle key={i} cx={f2(mx(t) + o * hw(t))} cy={f2(-L * t)} r="0.9" fill={p.rim} opacity="0.6" />;
        })}
      <path d={outline} fill="none" stroke={p.rim} strokeWidth="0.7" strokeOpacity="0.55" strokeLinejoin="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Open flower: origin = centre of the flower. Three sepals/petals above, three below, stamens in front.
function Bloom({ p, sd }) {
  const j = (m, a) => (rnd(sd * 4.7 + m) - 0.5) * a;
  const T = (m, rot, L, W, bend, fill, spots) => (
    <Tepal key={m} rot={rot + j(m, 8)} L={L * (1 + j(m + 10, 0.1))} W={W} bend={bend} fill={fill} p={p} spots={spots} sd={sd + m} />
  );
  const topFill = mix(p.light, p.mid, 0.4);
  const bottomFill = mix(p.light, p.mid, 0.5);
  const SA = [-34, -20, -7, 9, 22, 35];
  return (
    <g>
      {T(1, -62, 114, 30, -16, p.light, false)}
      {T(2, 62, 114, 30, 16, p.light, false)}
      {T(3, 0, 106, 29, 2, topFill, false)}
      {T(4, -114, 108, 32, -20, p.light, true)}
      {T(5, 114, 108, 32, 20, p.light, true)}
      {T(6, 180, 88, 30, 0, bottomFill, true)}
      <ellipse cx="0" cy="0" rx="8" ry="6" fill={G.light} />
      <ellipse cx="0" cy="0" rx="4" ry="3" fill={G.base} />
      {SA.map((a, i) => {
        const r = (a * Math.PI) / 180;
        const len = 60 + rnd(sd * 2.3 + i * 1.7) * 12;
        const ex = Math.sin(r) * len;
        const ey = -Math.cos(r) * len;
        return (
          <g key={i}>
            <path
              d={`M0 2Q${f2(Math.sin(r) * len * 0.25)} ${f2(-len * 0.55)} ${f2(ex)} ${f2(ey)}`}
              stroke={G.light}
              strokeWidth="1.2"
              fill="none"
              strokeLinecap="round"
            />
            <g transform={`translate(${f2(ex)} ${f2(ey)}) rotate(${f2(a * 1.1)})`}>
              <ellipse cx="0" cy="-6" rx="3.1" ry="8.5" fill="#8a3a1d" stroke="#5a2410" strokeWidth="0.4" />
              <ellipse cx="-0.9" cy="-6.5" rx="0.8" ry="5.5" fill="#c4683c" opacity="0.7" />
            </g>
          </g>
        );
      })}
      <path d="M0 2Q1 -36 3 -72" stroke={G.pale} strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="3" cy="-76" r="3.6" fill="#e9d08f" stroke="#b9a15a" strokeWidth="0.5" />
      <circle cx="2.2" cy="-77" r="1.1" fill="#f6e8b8" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Closed bud: pink tip, green base, seam lines. Origin = base of the bud, pointing up.
function LilyBud({ L = 66, W = 17, p }) {
  const N = 20;
  const lp = [];
  const rp = [];
  const mid = [];
  const hw = (t) => W * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.6);
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    lp.push([-hw(t), -L * t]);
    rp.push([hw(t), -L * t]);
    mid.push([0, -L * t]);
  }
  const outline = poly([...lp, ...[...rp].reverse()]);
  const seam = (s) => {
    const out = [];
    for (let k = 2; k <= 18; k++) {
      const t = k / N;
      out.push([s * hw(t) * 0.52, -L * t]);
    }
    return out;
  };
  return (
    <g>
      <path d={outline} fill={mix(p.light, p.mid, 0.5)} />
      <path d={poly([...lp.slice(0, 15), ...mid.slice(0, 15).reverse()])} fill={p.pale} opacity="0.3" />
      <path d={poly([...rp, ...[...mid].reverse()])} fill={p.rim} opacity="0.16" />
      <path d={poly([...lp.slice(0, 10), ...[...rp.slice(0, 10)].reverse()])} fill={G.light} opacity="0.8" />
      <path d={poly([...lp.slice(0, 5), ...[...rp.slice(0, 5)].reverse()])} fill={G.base} opacity="0.6" />
      <path d={polyline(mid.slice(2, 19))} stroke={p.rim} strokeWidth="0.5" strokeOpacity="0.45" fill="none" strokeLinecap="round" />
      <path d={polyline(seam(-1))} stroke={p.rim} strokeWidth="0.5" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
      <path d={polyline(seam(1))} stroke={p.rim} strokeWidth="0.5" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={p.rim} strokeWidth="0.6" strokeOpacity="0.55" strokeLinejoin="round" />
      <ellipse cx="0" cy="0" rx="3.4" ry="2.2" fill={G.base} stroke={G.dark} strokeWidth="0.4" strokeOpacity="0.7" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Lance leaf from (0,0) pointing up. bend curves the tip to the right (negative = left).
function Leaf({ x = 0, y = 0, rot = 0, L = 90, Wd = 14, bend = 0, fill = G.leaf }) {
  const N = 24;
  const lp = [];
  const rp = [];
  const mid = [];
  const hw = (t) => Wd * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.9) * (1 - 0.3 * t);
  const mx = (t) => bend * t * t;
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    lp.push([mx(t) - hw(t), -L * t]);
    rp.push([mx(t) + hw(t), -L * t]);
    if (k < N) mid.push([mx(t), -L * t]);
  }
  const outline = poly([...lp, ...[...rp].reverse()]);
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})`}>
      <path d={outline} fill={fill} />
      <path d={poly([[0, 0], ...lp, [mx(1), -L]])} fill={G.light} opacity="0.3" />
      <path d={poly([[0, 0], ...rp, [mx(1), -L]])} fill={G.dark} opacity="0.3" />
      <path d={polyline(mid)} stroke={G.pale} strokeWidth={Math.max(0.6, Wd * 0.08)} strokeOpacity="0.8" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={G.dark} strokeWidth="0.6" strokeOpacity="0.65" strokeLinejoin="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Stems: cubic through P, slightly tapered
const bz = (P, t) => {
  const m = 1 - t;
  const f = (i) => m * m * m * P[0][i] + 3 * m * m * t * P[1][i] + 3 * m * t * t * P[2][i] + t * t * t * P[3][i];
  return [f(0), f(1)];
};
const bzd = (P, t) => {
  const m = 1 - t;
  const f = (i) => 3 * m * m * (P[1][i] - P[0][i]) + 6 * m * t * (P[2][i] - P[1][i]) + 3 * t * t * (P[3][i] - P[2][i]);
  return [f(0), f(1)];
};
const ang = (P, t) => {
  const [dx, dy] = bzd(P, t);
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
};

function Stem({ P, w0 = 6, w1 = 3.6 }) {
  const N = 26;
  const Lp = [];
  const Rp = [];
  const hi = [];
  const lo = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const [x, y] = bz(P, t);
    const [dx, dy] = bzd(P, t);
    const len = Math.hypot(dx, dy) || 1;
    const n0 = -dy / len;
    const n1 = dx / len;
    const w = (w0 + (w1 - w0) * t) / 2;
    Lp.push([x - n0 * w, y - n1 * w]);
    Rp.push([x + n0 * w, y + n1 * w]);
    hi.push([x - n0 * w * 0.35, y - n1 * w * 0.35]);
    lo.push([x + n0 * w * 0.6, y + n1 * w * 0.6]);
  }
  return (
    <g>
      <path d={poly([...Lp, ...[...Rp].reverse()])} fill={G.base} stroke={G.dark} strokeWidth="0.6" strokeOpacity="0.7" strokeLinejoin="round" />
      <path d={polyline(lo)} stroke={G.dark} strokeWidth="1" strokeOpacity="0.35" fill="none" strokeLinecap="round" />
      <path d={polyline(hi)} stroke={G.light} strokeWidth="1.1" strokeOpacity="0.75" fill="none" strokeLinecap="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
const S1 = [[0, 0], [8, -92], [-6, -172], [0, -232]]; // main stem up to the flower
const S2 = [[0, 0], [-24, -2], [-52, -8], [-76, -24]]; // bud stalk, drawn from the branch point
const BRANCH_T = 0.52;

// t = place on the main stem, rot = angle away from the stem, bend = tip curl
const LEAVES = [
  { t: 0.14, rot: -52, L: 96, Wd: 15, bend: -36, fill: G.leaf },
  { t: 0.2, rot: 54, L: 100, Wd: 15, bend: 40, fill: G.leaf2 },
  { t: 0.36, rot: -44, L: 86, Wd: 13, bend: -26, fill: G.leaf2 },
  { t: 0.42, rot: 46, L: 82, Wd: 13, bend: 28, fill: G.leaf },
  { t: 0.64, rot: 40, L: 58, Wd: 9.5, bend: 18, fill: G.leaf2 },
];

export function PinkLily({ color = "#f29ab0", seed = 1, flip = false }) {
  const p = palette(color);
  const [fx, fy] = bz(S1, 1);
  const fa = ang(S1, 1) + (rnd(seed * 5.1) - 0.5) * 10;
  const [bx, by] = bz(S1, BRANCH_T);
  const ba = ang(S1, BRANCH_T);
  const [ex, ey] = bz(S2, 1);
  const ea = ang(S2, 1);
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      {LEAVES.map((l, i) => {
        const [x, y] = bz(S1, l.t);
        const a = ang(S1, l.t);
        const jj = rnd(i * 4.3 + seed * 9.1) - 0.5;
        return (
          <g key={i} transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(a)})`}>
            <Leaf rot={l.rot + jj * 8} L={l.L * (1 + jj * 0.1)} Wd={l.Wd} bend={l.bend} fill={l.fill} />
          </g>
        );
      })}
      <Stem P={S1} w0={6.2} w1={3.6} />
      <g transform={`translate(${f2(bx)} ${f2(by)}) rotate(${f2(ba)})`}>
        <Stem P={S2} w0={3.2} w1={2.4} />
        <g transform={`translate(${f2(ex)} ${f2(ey)}) rotate(${f2(ea)})`}>
          <LilyBud p={p} />
        </g>
      </g>
      <g transform={`translate(${f2(fx)} ${f2(fy)}) rotate(${f2(fa)})`}>
        <g transform="scale(1.12)">
          <Bloom p={p} sd={seed * 7} />
        </g>
      </g>
    </g>
  );
}

export default PinkLily;
