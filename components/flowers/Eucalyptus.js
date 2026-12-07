// Silver-dollar eucalyptus FILLER branch, drawn after the "Full" branch of
// fillerforsvg/Eucalyptus Botanical Parts Reference Sheet.png
//
// One self-contained export: <Eucalyptus seed flip />
//   - base of the woody stem at (0,0), points up (leans a little to the right), about 360 tall and 300 wide
//   - round / oval opposite leaves in three tones (deep green, blue-gray sage, pale), midrib + fine veins
//   - flat fills only (no <defs>), deterministic: `seed` only nudges leaf angles and sizes a little
//   - `flip` mirrors the branch (lean to the left) so two sprigs can frame a bouquet
// Use it behind the main flowers, e.g. translate + rotate + scale(0.4).

const TONES = {
  deep: { base: "#4c8744", light: "#7fb26e", dark: "#2c5c34", vein: "#c9d89b" },
  sage: { base: "#78a08a", light: "#adcdb8", dark: "#4b7564", vein: "#d8e4ba" },
  pale: { base: "#b2cab6", light: "#deece2", dark: "#7a9a86", vein: "#e8eecf" },
};
const W = { base: "#8d8a52", dark: "#59562f", light: "#c6c47e", node: "#6e6a3b" };

const rnd = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const f2 = (n) => n.toFixed(2);
const poly = (pts) => `M${pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L")}Z`;
const polyline = (pts) => `M${pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L")}`;

// ---------------------------------------------------------------------------------------------
// Leaf pointing up from (0,0) on a short petiole. Round, slightly pointed at the base, bend curves the tip.
function Leaf({ x = 0, y = 0, rot = 0, L = 64, Wd = 33, tone = "deep", bend = 0 }) {
  const c = TONES[tone];
  const pet = 5;
  const N = 30;
  const hw = (t) => Wd * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.72);
  const mx = (t) => bend * t * t;
  const Y = (t) => -(pet + (L - pet) * t);
  const lp = [];
  const rp = [];
  const mid = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    lp.push([mx(t) - hw(t) * 0.97, Y(t)]);
    rp.push([mx(t) + hw(t), Y(t)]);
    if (k < N) mid.push([mx(t), Y(t)]);
  }
  const outline = poly([[0, 0], ...lp, ...[...rp].reverse()]);
  const veins = [];
  for (let k = 0; k < 6; k++) {
    const t0 = 0.12 + k * 0.1;
    const t1 = Math.min(0.9, t0 + 0.26);
    for (const s of [1, -1]) {
      const sx = mx(t0);
      const sy = Y(t0);
      const ex = mx(t1) + s * hw(t1) * 0.86;
      const ey = Y(t1) + 3;
      veins.push(<path key={`${k}${s}`} d={`M${f2(sx)} ${f2(sy)}Q${f2(sx + s * hw(t0) * 0.55)} ${f2(sy + (ey - sy) * 0.15)} ${f2(ex)} ${f2(ey)}`} />);
    }
  }
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})`}>
      <path d={`M0 0L${f2(mx(0))} ${f2(Y(0))}`} stroke={W.base} strokeWidth="2.2" strokeLinecap="round" />
      <path d={outline} fill={c.base} />
      <path d={poly([[mx(0), Y(0)], ...lp, [mx(1), Y(1)]])} fill={c.light} opacity="0.34" />
      <path d={poly([[mx(0), Y(0)], ...rp, [mx(1), Y(1)]])} fill={c.dark} opacity="0.22" />
      <g stroke={c.vein} strokeWidth="0.4" strokeOpacity="0.55" fill="none" strokeLinecap="round">{veins}</g>
      <path d={polyline(mid)} stroke={c.vein} strokeWidth="1.1" strokeOpacity="0.9" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={c.dark} strokeWidth="0.6" strokeOpacity="0.55" strokeLinejoin="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Woody stem: cubic through P, tapering, with small nodes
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

function Stem({ P, w0, w1, nodes = [] }) {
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
      <path d={poly([...Lp, ...[...Rp].reverse()])} fill={W.base} stroke={W.dark} strokeWidth="0.6" strokeOpacity="0.75" strokeLinejoin="round" />
      <path d={polyline(lo)} stroke={W.dark} strokeWidth="1" strokeOpacity="0.35" fill="none" strokeLinecap="round" />
      <path d={polyline(hi)} stroke={W.light} strokeWidth="1.1" strokeOpacity="0.8" fill="none" strokeLinecap="round" />
      {nodes.map((t) => {
        const [x, y] = bz(P, t);
        const [dx, dy] = bzd(P, t);
        const ang = (Math.atan2(dx, -dy) * 180) / Math.PI;
        const w = (w0 + (w1 - w0) * t) / 2;
        return (
          <g key={t} transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(ang)})`}>
            <ellipse cx="0" cy="0" rx={w * 1.25} ry="2.6" fill={W.node} stroke={W.dark} strokeWidth="0.5" strokeOpacity="0.7" />
            <path d={`M${f2(-w)} -0.6L${f2(w)} -0.6`} stroke={W.light} strokeWidth="0.6" strokeOpacity="0.7" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
const MAIN = [[0, 0], [6, -88], [24, -190], [66, -300]];
const on = (P, t) => bz(P, t);
const SB1 = (() => {
  const s = on(MAIN, 0.34);
  return [s, [s[0] + 36, s[1] - 4], [s[0] + 78, s[1] - 22], [s[0] + 118, s[1] - 52]];
})();
const SB2 = (() => {
  const s = on(MAIN, 0.66);
  return [s, [s[0] - 20, s[1] - 14], [s[0] - 44, s[1] - 38], [s[0] - 62, s[1] - 70]];
})();

// layers: z 0 = behind the stems, z 1 = in front. [P, t] = where the petiole starts, rot in degrees from vertical
const LEAVES = [
  // main stem
  { z: 0, s: [MAIN, 0.16], rot: -66, L: 58, Wd: 31, tone: "deep", bend: -5 },
  { z: 0, s: [MAIN, 0.16], rot: 70, L: 54, Wd: 29, tone: "sage", bend: 5 },
  { z: 0, s: [MAIN, 0.34], rot: -56, L: 76, Wd: 40, tone: "deep", bend: -6 },
  { z: 1, s: [MAIN, 0.5], rot: 64, L: 76, Wd: 40, tone: "sage", bend: 6 },
  { z: 0, s: [MAIN, 0.5], rot: -62, L: 68, Wd: 36, tone: "deep", bend: -5 },
  { z: 1, s: [MAIN, 0.66], rot: 52, L: 68, Wd: 36, tone: "pale", bend: 4 },
  { z: 0, s: [MAIN, 0.82], rot: -52, L: 68, Wd: 34, tone: "pale", bend: -4 },
  { z: 1, s: [MAIN, 0.82], rot: 54, L: 62, Wd: 32, tone: "deep", bend: 4 },
  { z: 1, s: [MAIN, 0.95], rot: -30, L: 50, Wd: 26, tone: "sage", bend: -3 },
  { z: 1, s: [MAIN, 0.95], rot: 34, L: 50, Wd: 26, tone: "deep", bend: 3 },
  { z: 0, s: [MAIN, 1], rot: 6, L: 62, Wd: 31, tone: "sage", bend: 3 },
  // right branch
  { z: 0, s: [SB1, 0.55], rot: -8, L: 54, Wd: 28, tone: "deep", bend: -2 },
  { z: 1, s: [SB1, 0.55], rot: 112, L: 50, Wd: 26, tone: "sage", bend: 3 },
  { z: 0, s: [SB1, 1], rot: 32, L: 56, Wd: 29, tone: "sage", bend: 4 },
  { z: 1, s: [SB1, 1], rot: 100, L: 52, Wd: 27, tone: "deep", bend: 5 },
  { z: 1, s: [SB1, 1], rot: 160, L: 50, Wd: 24, tone: "sage", bend: -4 },
  // left branch
  { z: 0, s: [SB2, 1], rot: -44, L: 56, Wd: 29, tone: "pale", bend: -4 },
  { z: 1, s: [SB2, 1], rot: 22, L: 56, Wd: 29, tone: "deep", bend: 4 },
  { z: 0, s: [SB2, 0.55], rot: -112, L: 46, Wd: 24, tone: "sage", bend: -3 },
];

export function Eucalyptus({ seed = 1, flip = false }) {
  const leaf = (l, i) => {
    const [P, t] = l.s;
    const [x, y] = on(P, t);
    const j = (k) => rnd(i * 7.3 + seed * 19.7 + k) - 0.5;
    return <Leaf key={i} x={x} y={y} rot={l.rot + j(1) * 12} L={l.L * (1 + j(2) * 0.14)} Wd={l.Wd * (1 + j(3) * 0.14)} tone={l.tone} bend={l.bend} />;
  };
  const back = LEAVES.map((l, i) => (l.z === 0 ? leaf(l, i) : null));
  const front = LEAVES.map((l, i) => (l.z === 1 ? leaf(l, i) : null));
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      {back}
      <Stem P={SB1} w0={4.4} w1={2.4} nodes={[0.55, 0.92]} />
      <Stem P={SB2} w0={3.8} w1={2.2} nodes={[0.9]} />
      <Stem P={MAIN} w0={8} w1={3.8} nodes={[0.16, 0.34, 0.5, 0.66, 0.82, 0.95]} />
      {front}
    </g>
  );
}

export default Eucalyptus;
