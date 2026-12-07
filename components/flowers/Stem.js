import { shade } from "@/lib/color";

// Natural flower stem (see "Stem rules" in PLAN.md). Not a plain bezier: the stem leaves the head along the
// head's own axis (so it follows the tilt), then bends into a C, S, or lean curve picked by `seed`.
// Every flower gets its own curve, but all of them can end at the same gather point.

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const STEM_VARIANTS = ["gentle", "s", "left", "right"];

// positive deg = clockwise on screen (SVG, y down)
const rot = ([x, y], deg) => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x * c - y * s, x * s + y * c];
};

const bez = (p, t) => {
  const m = 1 - t;
  return [0, 1].map((i) => m * m * m * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t * t * t * p[3][i]);
};
const dbez = (p, t) => {
  const m = 1 - t;
  return [0, 1].map((i) => 3 * m * m * (p[1][i] - p[0][i]) + 6 * m * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i]));
};

// from = where the stem leaves the head, to = gather point (the stem's cut end), tilt = head tilt in degrees.
export function stemCurve({ from, to, tilt = 0, seed = 1, variant }) {
  const r = rng(seed * 9973 + 17);
  const v = variant || STEM_VARIANTS[Math.floor(r() * 4)];
  const s = r() < 0.5 ? -1 : 1;
  const j1 = 0.6 + r() * 0.8;
  const j2 = 0.6 + r() * 0.8;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const L = Math.hypot(dx, dy) || 1;
  const u = [dx / L, dy / L];
  const a = (tilt * Math.PI) / 180;
  const h = [-Math.sin(a), Math.cos(a)];
  let ds = 0;
  let de = 0;
  if (v === "gentle") { ds = -s * 10 * j1; de = s * 15 * j2; }
  else if (v === "s") { ds = -s * 18 * j1; de = -s * 16 * j2; }
  else if (v === "left") { ds = 0; de = 22 * j2; }
  else { ds = 0; de = -22 * j2; }
  const d1 = rot(h, ds);
  const d2 = rot(u, de);
  const p = [
    from,
    [from[0] + d1[0] * 0.36 * L, from[1] + d1[1] * 0.36 * L],
    [to[0] - d2[0] * 0.4 * L, to[1] - d2[1] * 0.4 * L],
    to,
  ];
  const at = (t) => {
    const [x, y] = bez(p, t);
    const [tx0, ty0] = dbez(p, t);
    const m = Math.hypot(tx0, ty0) || 1;
    return { x, y, tx: tx0 / m, ty: ty0 / m };
  };
  return { variant: v, length: L, p, at };
}

// Transform that puts a leaf (drawn pointing up from 0,0) on the stem at t, leaning `ang` degrees to `side` (-1 / 1).
export function leafTransform(curve, t, side, ang, k) {
  const { x, y, tx, ty } = curve.at(t);
  const th = (Math.atan2(-tx, ty) * 180) / Math.PI + side * ang; // stem "up" direction + lean
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${th.toFixed(1)}) scale(${k.toFixed(3)})`;
}

const f = (n) => n.toFixed(2);

export function Stem({ curve, width = 4, color = "#3f8f3a", nodes = [0.36, 0.68] }) {
  const base = color;
  const light = shade(color, 0.32);
  const dark = shade(color, -0.3);
  const rim = shade(color, -0.45);
  const N = 40;
  const A = [];
  const B = [];
  const C = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const { x, y, tx, ty } = curve.at(t);
    const w = (width * (0.82 + 0.28 * t)) / 2;
    const nx = ty;
    const ny = -tx;
    A.push([x + nx * w, y + ny * w]);
    B.push([x - nx * w, y - ny * w]);
    C.push({ x, y, nx, ny, w });
  }
  const pt = (q) => `${f(q[0])} ${f(q[1])}`;
  const wEnd = C[N].w;
  const body = `M${A.map(pt).join("L")}A${f(wEnd)} ${f(wEnd)} 0 0 1 ${pt(B[N])}L${[...B].reverse().map(pt).join("L")}Z`;
  const line = (off, from = 2, to = N - 2) =>
    "M" + C.slice(from, to + 1).map((c) => `${f(c.x + c.nx * c.w * off)} ${f(c.y + c.ny * c.w * off)}`).join("L");
  const avg = width * 0.95;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={body} fill={base} />
      <path d={line(0.5)} stroke={dark} strokeWidth={avg * 0.34} fill="none" opacity="0.4" />
      <path d={line(-0.42, 3, N - 3)} stroke={light} strokeWidth={avg * 0.3} fill="none" opacity="0.7" />
      {nodes.map((t, i) => {
        const c = C[Math.round(t * N)];
        const ang = (Math.atan2(c.ny, c.nx) * 180) / Math.PI;
        return (
          <g key={i} transform={`translate(${f(c.x)} ${f(c.y)}) rotate(${f(ang)})`}>
            <ellipse rx={c.w * 1.18} ry={c.w * 0.42} fill={base} stroke={rim} strokeWidth="0.5" strokeOpacity="0.8" />
            <ellipse cx={-c.w * 0.35} cy={-c.w * 0.08} rx={c.w * 0.5} ry={c.w * 0.14} fill={light} opacity="0.55" />
          </g>
        );
      })}
      <path d={body} fill="none" stroke={rim} strokeWidth="0.7" strokeOpacity="0.75" />
    </g>
  );
}

export default Stem;
