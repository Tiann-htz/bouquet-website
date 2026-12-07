// Lavender FILLER sprig, drawn after the "Full" sprig of
// fillerforsvg/Lavender Botanical Parts Reference Sheet.png
//
// One self-contained export: <Lavender color seed flip />
//   - base of the stems at (0,0), points up, about 350 tall and 290 wide
//   - three flower spikes (tall, right, short left) rising from a rosette of long narrow gray-green leaves
//   - each spike is a stack of whorls: closed dark buds with a green calyx near the tip, loose open florets lower down
//   - flat fills only (no <defs>), deterministic: `seed` only nudges bud angles and sizes a little
//   - `color` is the main purple; the light, pale and deep tones are derived from it
//   - `flip` mirrors the sprig so two of them can frame a bouquet
// Use it behind the main flowers, e.g. translate + rotate + scale(0.4).

const G = {
  base: "#6f9645",
  dark: "#46682b",
  light: "#a9c97a",
  pale: "#c6dba3",
  leaf: "#7a9f55",
  gray: "#9db98a",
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
    pale: mix(color, "#ffffff", 0.7),
    light: mix(color, "#ffffff", 0.4),
    mid: color,
    deep: mix(color, "#2b1d63", 0.45),
    rim: mix(color, "#2b1d63", 0.62),
  };
}

// ---------------------------------------------------------------------------------------------
// Closed bud: three overlapping lobes (left, right, centre) sitting in a toothed green calyx.
// Origin = base of the pedicel, pointing up.
function lobe(len, w, rot, fill, p, main) {
  const N = 14;
  const lp = [];
  const rp = [];
  const mid = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const hw = w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.78)), 0.58);
    lp.push([-hw, -len * t]);
    rp.push([hw, -len * t]);
    mid.push([0, -len * t]);
  }
  const d = poly([...lp, ...[...rp].reverse()]);
  return (
    <g transform={`rotate(${f2(rot)})`}>
      <path d={d} fill={fill} />
      <path d={poly([...lp, ...[...mid].reverse()])} fill={p.light} opacity={main ? 0.32 : 0.16} />
      <path d={poly([...rp, ...[...mid].reverse()])} fill={p.rim} opacity="0.28" />
      <path d={polyline(mid.slice(2, N - 1))} stroke={p.rim} strokeWidth="0.5" strokeOpacity="0.45" fill="none" strokeLinecap="round" />
      <path d={d} fill="none" stroke={p.rim} strokeWidth="0.5" strokeOpacity="0.5" strokeLinejoin="round" />
    </g>
  );
}

function Bud({ x = 0, y = 0, rot = 0, L = 24, W = 9.2, p }) {
  const pd = 4;
  const cL = L * 0.28;
  const cw = W * 0.4;
  const calyx =
    `M${f2(-cw * 0.35)} ${-pd}L${f2(-cw)} ${f2(-pd - cL * 0.65)}L${f2(-cw * 0.92)} ${f2(-pd - cL)}` +
    `L${f2(-cw * 0.45)} ${f2(-pd - cL * 0.78)}L${f2(-cw * 0.2)} ${f2(-pd - cL * 1.14)}L0 ${f2(-pd - cL * 0.82)}` +
    `L${f2(cw * 0.2)} ${f2(-pd - cL * 1.14)}L${f2(cw * 0.45)} ${f2(-pd - cL * 0.78)}L${f2(cw * 0.92)} ${f2(-pd - cL)}` +
    `L${f2(cw)} ${f2(-pd - cL * 0.65)}L${f2(cw * 0.35)} ${-pd}Z`;
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})`}>
      <path d={`M0 0L0 ${-pd}`} stroke={G.base} strokeWidth="1.5" strokeLinecap="round" />
      <g transform={`translate(0 ${f2(-(pd + cL * 0.4))})`}>
        {lobe(L * 0.84, W * 0.46, -15, p.mid, p, false)}
        {lobe(L * 0.86, W * 0.46, 15, p.deep, p, false)}
        {lobe(L, W * 0.5, 0, mix(p.mid, p.deep, 0.3), p, true)}
      </g>
      <path d={calyx} fill={G.base} stroke={G.dark} strokeWidth="0.5" strokeOpacity="0.7" strokeLinejoin="round" />
      <path d={`M0 ${-pd}L0 ${f2(-pd - cL * 0.7)}`} stroke={G.dark} strokeWidth="0.4" strokeOpacity="0.45" strokeLinecap="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Open floret (sheet 1, 6 and 8): rounded petals, two bigger ones on top, three smaller ones below.
const petalD = (L, W) =>
  `M0 0C${f2(-W * 0.5)} ${f2(-L * 0.22)} ${f2(-W * 1.12)} ${f2(-L * 0.72)} ${f2(-W * 0.5)} ${f2(-L * 0.96)}` +
  `Q0 ${f2(-L * 1.07)} ${f2(W * 0.5)} ${f2(-L * 0.96)}C${f2(W * 1.12)} ${f2(-L * 0.72)} ${f2(W * 0.5)} ${f2(-L * 0.22)} 0 0Z`;

function Petal({ a, L, W, fill, p }) {
  const d = petalD(L, W);
  return (
    <g transform={`rotate(${a})`}>
      <path d={d} fill={fill} />
      <path d={petalD(L * 0.78, W * 0.7)} fill={p.pale} opacity="0.35" transform={`translate(${f2(-W * 0.12)} ${f2(-L * 0.12)})`} />
      <path d={`M0 ${f2(-L * 0.12)}L0 ${f2(-L * 0.78)}`} stroke={p.rim} strokeWidth="0.5" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
      <path
        d={`M0 ${f2(-L * 0.2)}L${f2(-W * 0.55)} ${f2(-L * 0.62)}M0 ${f2(-L * 0.2)}L${f2(W * 0.55)} ${f2(-L * 0.62)}`}
        stroke={p.rim}
        strokeWidth="0.35"
        strokeOpacity="0.3"
        fill="none"
        strokeLinecap="round"
      />
      <path d={d} fill="none" stroke={p.rim} strokeWidth="0.55" strokeOpacity="0.5" strokeLinejoin="round" />
    </g>
  );
}

function Floret({ x = 0, y = 0, rot = 0, s = 1, p, tone = "light", kind = "front" }) {
  const up = tone === "mid" ? p.mid : p.light;
  const lo = tone === "mid" ? p.light : mix(p.light, p.pale, 0.55);
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)}) scale(${f2(s)})`}>
      {kind === "front" ? (
        <>
          <Petal a={180} L={11} W={8.5} fill={lo} p={p} />
          <Petal a={-110} L={12} W={9} fill={lo} p={p} />
          <Petal a={110} L={12} W={9} fill={lo} p={p} />
          <Petal a={-38} L={15} W={10.5} fill={up} p={p} />
          <Petal a={38} L={15} W={10.5} fill={up} p={p} />
          <circle r="3.4" fill={p.deep} opacity="0.55" />
          <circle r="1.9" fill="#c9b072" />
          <circle cx="-0.6" cy="-0.6" r="0.7" fill="#efe0a8" />
        </>
      ) : (
        <>
          <path d="M-2 0L-3.6 -9L3.6 -9L2 0Z" fill={mix(p.light, G.base, 0.3)} />
          <g transform="translate(0 -9)">
            <Petal a={-78} L={10} W={7} fill={lo} p={p} />
            <Petal a={76} L={10} W={7} fill={lo} p={p} />
            <Petal a={-30} L={15} W={10} fill={up} p={p} />
            <Petal a={28} L={14} W={9.5} fill={up} p={p} />
            <Petal a={0} L={10} W={8} fill={lo} p={p} />
            <circle r="1.5" fill="#c9b072" />
          </g>
          <path
            d="M-3 0L-5 -7L-3.5 -6L-2 -9L0 -6.5L2 -9L3.5 -6L5 -7L3 0Z"
            fill={G.base}
            stroke={G.dark}
            strokeWidth="0.5"
            strokeOpacity="0.7"
            strokeLinejoin="round"
          />
        </>
      )}
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Narrow pointed leaf from (0,0) pointing up. bend curves the tip to the right (negative = left).
function Leaf({ x = 0, y = 0, rot = 0, L = 100, Wd = 9, bend = 0, fill = G.leaf }) {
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
      <path d={poly([[0, 0], ...rp, [mx(1), -L]])} fill={G.dark} opacity="0.28" />
      <path d={polyline(mid)} stroke={G.pale} strokeWidth={Math.max(0.5, Wd * 0.1)} strokeOpacity="0.8" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={G.dark} strokeWidth="0.55" strokeOpacity="0.6" strokeLinejoin="round" />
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

function Stem({ P, w0 = 4, w1 = 2.2 }) {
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
      <path d={polyline(lo)} stroke={G.dark} strokeWidth="0.9" strokeOpacity="0.35" fill="none" strokeLinecap="round" />
      <path d={polyline(hi)} stroke={G.light} strokeWidth="1" strokeOpacity="0.75" fill="none" strokeLinecap="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// One whorl on a spike: a ring of buds (and a few open florets on the outer side) around the stem, with small bracts.
function Whorl({ x, y, a, s, n, open, sd, p }) {
  const offs =
    n >= 6 ? [-46, -28, -10, 10, 28, 46] : n === 5 ? [-42, -21, 0, 21, 42] : n === 3 ? [-16, 0, 16] : [-38, -14, 14, 38];
  const items = offs.map((o, k) => {
    const j = (m) => rnd(sd * 13.1 + k * 3.7 + m) - 0.5;
    return {
      k,
      o: o + j(1) * 14,
      L: 32 * s * (1 + j(2) * 0.2),
      W: 12.4 * s * (1 + j(3) * 0.14),
      isOpen: n >= 4 && Math.abs(o) > 34 && rnd(sd * 5.3 + k * 1.9) < open,
      tone: rnd(sd * 2.1 + k) > 0.5 ? "light" : "mid",
      kind: rnd(sd * 8.7 + k * 2.3) > 0.55 ? "side" : "front",
    };
  });
  items.sort((u, v) => Math.abs(v.o) - Math.abs(u.o)); // outer first, centre on top
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(a)})`}>
      <Leaf x={-1} y={0} rot={-72} L={11 * s} Wd={2.6 * s} bend={-1} fill={G.base} />
      <Leaf x={1} y={0} rot={72} L={11 * s} Wd={2.6 * s} bend={1} fill={G.base} />
      {items.map((it) => {
        if (!it.isOpen) return <Bud key={it.k} rot={it.o} L={it.L} W={it.W} p={p} />;
        const r = (it.o * Math.PI) / 180;
        const len = 19 * s;
        const fx = Math.sin(r) * len;
        const fy = -Math.cos(r) * len;
        return (
          <g key={it.k}>
            <path d={`M0 0L${f2(fx)} ${f2(fy)}`} stroke={G.base} strokeWidth="1.4" strokeLinecap="round" />
            <Floret x={fx} y={fy} rot={it.o * 0.85} s={s * 1.2} p={p} tone={it.tone} kind={it.kind} />
          </g>
        );
      })}
      <ellipse cx="0" cy="0" rx={2.8 * s} ry={1.8 * s} fill={G.base} stroke={G.dark} strokeWidth="0.4" strokeOpacity="0.7" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
const S1 = [[0, 0], [4, -112], [0, -226], [-18, -326]];
const S2 = [[0, 0], [26, -84], [62, -176], [100, -262]];
const S3 = [[0, 0], [-16, -74], [-42, -150], [-70, -224]];
// t0 = where the first whorl sits on the stem, top = bud size at the tip (1 = size at the bottom), open = chance of an open floret
const SPIKES = [
  { P: S1, t0: 0.46, n: 7, top: 0.62, open: 0.6 },
  { P: S2, t0: 0.56, n: 6, top: 0.66, open: 0.35 },
  { P: S3, t0: 0.62, n: 4, top: 0.8, open: 0.9 },
];

// basal rosette: long, narrow, gray-green leaves curving outward
const LEAVES = [
  { rot: -52, L: 150, Wd: 9.5, bend: -30, fill: G.leaf },
  { rot: 40, L: 140, Wd: 9, bend: 26, fill: G.leaf },
  { rot: -30, L: 126, Wd: 8, bend: -16, fill: G.gray },
  { rot: 62, L: 116, Wd: 8, bend: 30, fill: G.gray },
  { rot: -72, L: 100, Wd: 7, bend: -22, fill: G.gray },
];

export function Lavender({ color = "#7c62cc", seed = 1, flip = false }) {
  const p = palette(color);
  const spikes = SPIKES.map((sp, si) => {
    const out = [];
    // terminal cluster of three small buds at the tip
    {
      const [x, y] = bz(sp.P, 1);
      const [dx, dy] = bzd(sp.P, 1);
      const a = (Math.atan2(dx, -dy) * 180) / Math.PI;
      out.push(<Whorl key="tip" x={x} y={y} a={a} s={sp.top * 0.62} n={3} open={0} sd={seed * 11 + si} p={p} />);
    }
    // whorls from the tip down, so the lower ones overlap the upper ones
    for (let i = sp.n - 1; i >= 0; i--) {
      const f = sp.n === 1 ? 0 : i / (sp.n - 1);
      const t = sp.t0 + (1 - sp.t0) * f * 0.96;
      const [x, y] = bz(sp.P, t);
      const [dx, dy] = bzd(sp.P, t);
      const a = (Math.atan2(dx, -dy) * 180) / Math.PI;
      const s = 1 - (1 - sp.top) * f;
      const nb = f < 0.4 ? 6 : f < 0.75 ? 5 : 4;
      out.push(<Whorl key={i} x={x} y={y} a={a} s={s} n={nb} open={sp.open * (1 - f * 0.7)} sd={seed * 31 + si * 7 + i} p={p} />);
    }
    return <g key={si}>{out}</g>;
  });
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      {LEAVES.map((l, i) => {
        const j = rnd(i * 4.3 + seed * 9.1) - 0.5;
        return <Leaf key={i} x={l.rot < 0 ? -2 : 2} y={-3} rot={l.rot + j * 6} L={l.L * (1 + j * 0.1)} Wd={l.Wd} bend={l.bend} fill={l.fill} />;
      })}
      {SPIKES.map((sp, i) => (
        <Stem key={i} P={sp.P} w0={4.2 - i * 0.3} w1={2.2} />
      ))}
      {spikes}
    </g>
  );
}

export default Lavender;
