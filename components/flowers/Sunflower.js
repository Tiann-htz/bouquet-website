import { shade } from "@/lib/color";

// Sunflower head, drawn after the reference: two rings of pointed petals with pencil veins,
// warm orange-brown outline, dark brown seed disc with a lighter fringe and a darker center.
// Every view is a real 3D projection of the same head (yaw/pitch), not a flipped copy.
// Head is centered at (0,0), radius ~48. Stem attach offset stays 17 (see Bouquet.js).
// views: front | left | right | side

const R_DISC = 18;
const HOLE = 8; // radius of the dark shallow center
const LEAF = "#15803d";

const VIEWS = {
  front: { yaw: 0, pitch: 0 },
  left: { yaw: -36, pitch: 10 },
  right: { yaw: 36, pitch: 10 },
  side: { yaw: 82, pitch: 6 },
};

export function SunflowerDefs({ id }) {
  return (
    <>
      <radialGradient id={`${id}-sc`}>
        <stop offset="0" stopColor="#6b3512" />
        <stop offset="0.7" stopColor="#7a3f15" />
        <stop offset="1" stopColor="#8a4b16" />
      </radialGradient>
      <radialGradient id={`${id}-hole`}>
        <stop offset="0" stopColor="#120602" />
        <stop offset="0.7" stopColor="#24100a" />
        <stop offset="1" stopColor="#4a2410" />
      </radialGradient>
    </>
  );
}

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

const rnd = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const fmt = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
const poly = (pts) => `M${pts.map(fmt).join("L")}Z`;
const polyline = (pts) => `M${pts.map(fmt).join("L")}`;

// closed smooth path through points (duplicate points stay as sharp corners)
function smooth(pts) {
  const n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${fmt(mid(pts[n - 1], pts[0]))}`;
  for (let i = 0; i < n; i++) {
    d += `Q${fmt(pts[i])} ${fmt(mid(pts[i], pts[(i + 1) % n]))}`;
  }
  return `${d}Z`;
}

// yaw = turn left/right, pitch = face tilted up. Weak perspective so the near side is bigger.
function makeProj(v) {
  const y = (v.yaw * Math.PI) / 180;
  const p = (v.pitch * Math.PI) / 180;
  const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p);
  return (x, yy, z) => {
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = yy * cp - z1 * sp;
    const z2 = yy * sp + z1 * cp;
    const k = 1 / (1 - z2 / 220);
    return [x1 * k, y2 * k, z2];
  };
}

// One pointed petal in the head plane, curving backward toward the tip.
function makePetal(P, { a, r0, L, W, droop, bend = 0, zOff = 0 }) {
  const hw = (t) => W * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.8))), 0.55);
  const pt = (t, s) => {
    const w = bend * t * t + s * hw(t);
    const r = r0 + t * L;
    const x = r * Math.cos(a) - w * Math.sin(a);
    const y = r * Math.sin(a) + w * Math.cos(a);
    return P(x, y, zOff - droop * t * t);
  };
  const outline = (t0, t1, n) => {
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push(pt(t0 + ((t1 - t0) * k) / n, 1));
    for (let k = n; k >= 0; k--) pts.push(pt(t0 + ((t1 - t0) * k) / n, -1));
    return smooth(pts);
  };
  const line = (t0, t1, s, n = 5) => {
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push(pt(t0 + ((t1 - t0) * k) / n, s));
    return polyline(pts);
  };
  return { outline, line, depth: pt(0.6, 0)[2] };
}

export default function Sunflower({ id, color, view = "front" }) {
  const v = VIEWS[view] || VIEWS.front;
  const P = makeProj(v);
  const cosY = Math.cos((v.yaw * Math.PI) / 180);
  const cosP = Math.cos((v.pitch * Math.PI) / 180);

  const edge = mix(color, "#b4530f", 0.7);
  const deep = mix(color, "#b4530f", 0.5);
  const hi = shade(color, 0.55);

  const ring = (rad, z, n = 40) =>
    Array.from({ length: n }, (_, k) => {
      const a = (k / n) * 2 * Math.PI;
      return P(rad * Math.cos(a), rad * Math.sin(a), z);
    });
  const dome = (r) => 4.5 + 3.5 * (1 - (r / R_DISC) ** 2);

  // ---- back of the head: green cap + small sepals (only show in turned views)
  const cap = [5, 4, 3, 2, 1, 0].map((k) => {
    const z = -5 - k * 2;
    const rad = R_DISC * Math.sqrt(Math.max(0.05, 1 - (k / 6.5) ** 2));
    return <path key={`cap${k}`} d={poly(ring(rad, z))} fill={shade(LEAF, -0.05 - k * 0.05)} stroke="#0f4d26" strokeWidth="0.5" strokeOpacity="0.6" />;
  });
  const sepals = Array.from({ length: 12 }).map((_, i) => {
    const a = (i / 12) * 2 * Math.PI + 0.1;
    const s = makePetal(P, { a, r0: 8, L: 19, W: 4, droop: 4, zOff: -5 });
    return <path key={`sp${i}`} d={s.outline(0, 1, 6)} fill={mix(LEAF, "#4ade80", 0.2 + 0.2 * rnd(i))} stroke="#0f4d26" strokeWidth="0.6" strokeOpacity="0.7" />;
  });

  // ---- petals
  const layers = [
    { n: 13, off: 0, r0: 12, L: 36, W: 6.6, droop: -7, fill: mix(color, "#ea8a0c", 0.3), z: 0 },
    { n: 13, off: Math.PI / 13, r0: 12, L: 32, W: 6.2, droop: -6, fill: shade(color, 0.08), z: 1.5 },
  ];
  const petalLayers = layers.map((ly, li) => {
    const list = Array.from({ length: ly.n }).map((_, i) => {
      const a = ly.off + (i * 2 * Math.PI) / ly.n + (rnd(i + li * 20) - 0.5) * 0.08;
      const L = ly.L * (0.94 + 0.12 * rnd(i * 3 + li));
      const bend = (rnd(i * 7 + li * 5) - 0.5) * 3;
      const p = makePetal(P, { a, r0: ly.r0, L, W: ly.W, droop: ly.droop, bend, zOff: ly.z });
      const fill = shade(ly.fill, 0.05 * Math.cos(a - 2.3));
      return { i, p, fill };
    });
    list.sort((x, y) => x.p.depth - y.p.depth);
    return list.map(({ i, p, fill }) => {
      const d = p.outline(0, 1, 8);
      return (
        <g key={`p${li}-${i}`}>
          <path d={d} fill={fill} />
          <path d={p.outline(0, 0.26, 3)} fill={deep} opacity="0.28" />
          <path d={p.line(0.3, 0.85, 0.3)} stroke={hi} strokeWidth="1.3" strokeOpacity="0.45" strokeLinecap="round" fill="none" />
          <path d={p.line(0.14, 0.9, 0)} stroke={deep} strokeWidth="0.6" strokeOpacity="0.55" strokeLinecap="round" fill="none" />
          <path d={p.line(0.25, 0.7, 0.5)} stroke={deep} strokeWidth="0.5" strokeOpacity="0.3" strokeLinecap="round" fill="none" />
          <path d={p.line(0.25, 0.7, -0.5)} stroke={deep} strokeWidth="0.5" strokeOpacity="0.3" strokeLinecap="round" fill="none" />
          <path d={d} fill="none" stroke={edge} strokeWidth="0.9" strokeLinejoin="round" strokeOpacity="0.85" />
        </g>
      );
    });
  });

  // ---- seed disc: extruded side, domed top, fringe ring, darker center, spiral seeds
  const body = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((z, k) => (
    <path key={`b${k}`} d={poly(ring(R_DISC, z))} fill={k === 0 ? "#3b1d08" : "#5a2e0e"} stroke={k === 0 ? "#2a1405" : "none"} strokeWidth="0.6" strokeOpacity="0.7" />
  ));
  const fringe = Array.from({ length: 26 }).map((_, k) => {
    const a = (k / 26) * 2 * Math.PI;
    const r = 16;
    const [x, y] = P(r * Math.cos(a), r * Math.sin(a), dome(r));
    return <ellipse key={`f${k}`} cx={x} cy={y} rx={1.5 * Math.max(0.3, cosY)} ry={1.5 * cosP} fill={k % 2 ? "#b8742a" : "#8a4b16"} opacity="0.9" />;
  });
  const grain = (count, rMin, rMax, seed0, colors, size, op, zOff) =>
    Array.from({ length: count }).map((_, i) => {
      const u = rnd(seed0 + i * 2);
      const r = Math.sqrt(rMin * rMin + u * (rMax * rMax - rMin * rMin));
      const a = rnd(seed0 + i * 2 + 1) * 2 * Math.PI;
      const sz = size * (0.6 + 0.8 * rnd(seed0 + i * 5 + 3));
      const [x, y] = P(r * Math.cos(a), r * Math.sin(a), dome(r) + zOff);
      const c = colors[Math.floor(rnd(seed0 + i * 7 + 1) * colors.length)];
      return <ellipse key={`g${seed0}-${i}`} cx={x} cy={y} rx={sz * Math.max(0.3, cosY)} ry={sz * cosP} fill={c} opacity={op} />;
    });
  const grainBrown = grain(150, HOLE + 1, 17, 1000, ["#b8742a", "#3b1d08", "#9a5a20", "#4a2410", "#c98a3a"], 0.75, 0.85, 0.2);
  const grainHole = grain(70, 0, HOLE - 0.8, 5000, ["#5a2e0e", "#0a0402", "#3b1d08", "#7a4a1c"], 0.55, 0.7, -1);

  return (
    <g>
      {cap}
      {sepals}
      {petalLayers}
      {body}
      <path d={poly(ring(R_DISC, 4.5))} fill={`url(#${id}-sc)`} stroke="#2a1405" strokeWidth="0.8" />
      {grainBrown}
      {fringe}
      <path d={poly(ring(HOLE + 1.6, dome(HOLE)))} fill="#4a2410" opacity="0.55" />
      <path d={poly(ring(HOLE, dome(HOLE) - 1.2))} fill={`url(#${id}-hole)`} />
      {grainHole}
    </g>
  );
}
