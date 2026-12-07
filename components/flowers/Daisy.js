import { shade } from "@/lib/color";

// Daisy head, drawn after the white daisy photo reference: two rings of long, narrow petals with
// rounded tips and fine parallel veins, cool soft shadows, and a domed yellow-orange center with grain.
// Every view is a real 3D projection of the same head (yaw/pitch), not a flipped copy.
// Head is centered at (0,0), radius ~36. Stem attach offset stays 12 (see Bouquet.js).
// views: front | left | right | side

const R_DISC = 12;
const LEAF = "#15803d";

const VIEWS = {
  front: { yaw: 0, pitch: 0 },
  left: { yaw: -36, pitch: 10 },
  right: { yaw: 36, pitch: 10 },
  side: { yaw: 82, pitch: 6 },
};

export function DaisyDefs({ id }) {
  return (
    <radialGradient id={`${id}-dc`}>
      <stop offset="0" stopColor="#fde047" />
      <stop offset="1" stopColor="#d97706" />
    </radialGradient>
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

// One long petal in the head plane, curving forward toward the tip. tip < 1 = blunter (rounder) end.
function makePetal(P, { a, r0, L, W, droop, bend = 0, zOff = 0, tip = 0.5 }) {
  const hw = (t) => W * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.75))), tip);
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

export default function Daisy({ id, color, view = "front" }) {
  const v = VIEWS[view] || VIEWS.front;
  const P = makeProj(v);
  const cosY = Math.cos((v.yaw * Math.PI) / 180);
  const cosP = Math.cos((v.pitch * Math.PI) / 180);

  // cool soft shadow tone so white petals still read on a white background
  const cool = "#8fa3b8";
  const edge = mix(color, "#7d8ea3", 0.5);
  const shadow = mix(color, cool, 0.5);

  const ring = (rad, z, n = 32) =>
    Array.from({ length: n }, (_, k) => {
      const a = (k / n) * 2 * Math.PI;
      return P(rad * Math.cos(a), rad * Math.sin(a), z);
    });
  const dome = (r) => 3 + 3 * (1 - (r / R_DISC) ** 2);

  // ---- back of the head: green cap + small sepals (only show in turned views)
  const cap = [3, 2, 1, 0].map((k) => {
    const z = -3 - k * 1.5;
    const rad = R_DISC * Math.sqrt(Math.max(0.05, 1 - (k / 4.5) ** 2));
    return <path key={`cap${k}`} d={poly(ring(rad, z))} fill={shade(LEAF, -0.05 - k * 0.06)} stroke="#0f4d26" strokeWidth="0.4" strokeOpacity="0.6" />;
  });
  const sepals = Array.from({ length: 8 }).map((_, i) => {
    const a = (i / 8) * 2 * Math.PI + 0.2;
    const s = makePetal(P, { a, r0: 4, L: 10, W: 2.8, droop: 2, zOff: -3, tip: 0.7 });
    return <path key={`sp${i}`} d={s.outline(0, 1, 5)} fill={mix(LEAF, "#4ade80", 0.2 + 0.2 * rnd(i))} stroke="#0f4d26" strokeWidth="0.4" strokeOpacity="0.7" />;
  });

  // ---- petals
  const layers = [
    { n: 13, off: 0, r0: 8, L: 29, W: 5.2, droop: -5, fill: mix(color, "#b5c3d6", 0.1), z: 0 },
    { n: 13, off: Math.PI / 13, r0: 8, L: 26, W: 5, droop: -4, fill: color, z: 1 },
  ];
  const petalLayers = layers.map((ly, li) => {
    const list = Array.from({ length: ly.n }).map((_, i) => {
      const a = ly.off + (i * 2 * Math.PI) / ly.n + (rnd(i + li * 20 + 50) - 0.5) * 0.1;
      const L = ly.L * (0.92 + 0.14 * rnd(i * 3 + li + 50));
      const bend = (rnd(i * 7 + li * 5 + 50) - 0.5) * 2.4;
      const p = makePetal(P, { a, r0: ly.r0, L, W: ly.W, droop: ly.droop, bend, zOff: ly.z });
      const fill = mix(ly.fill, "#9fb2c8", 0.06 + 0.06 * Math.cos(a - 2.3));
      return { i, p, fill };
    });
    list.sort((x, y) => x.p.depth - y.p.depth);
    return list.map(({ i, p, fill }) => {
      const d = p.outline(0, 1, 9);
      return (
        <g key={`p${li}-${i}`}>
          <path d={d} fill={fill} />
          <path d={p.outline(0, 0.2, 3)} fill={shadow} opacity="0.3" />
          <path d={p.line(0.25, 0.85, 0.35)} stroke="#ffffff" strokeWidth="1" strokeOpacity="0.6" strokeLinecap="round" fill="none" />
          {[-0.6, -0.2, 0.2, 0.6].map((s) => (
            <path key={s} d={p.line(0.1, 0.86, s)} stroke={shadow} strokeWidth="0.35" strokeOpacity="0.4" strokeLinecap="round" fill="none" />
          ))}
          <path d={d} fill="none" stroke={edge} strokeWidth="0.6" strokeLinejoin="round" strokeOpacity="0.7" />
        </g>
      );
    });
  });

  // ---- center: extruded edge, domed top, grain
  const body = [-1.5, -0.5, 0.5, 1.5, 2.5].map((z, k) => (
    <path key={`b${k}`} d={poly(ring(R_DISC, z))} fill={k === 0 ? "#92400e" : "#b45309"} stroke={k === 0 ? "#78350f" : "none"} strokeWidth="0.4" strokeOpacity="0.7" />
  ));
  const grain = Array.from({ length: 80 }).map((_, i) => {
    const r = Math.sqrt(rnd(i * 2 + 900)) * (R_DISC - 0.8);
    const a = rnd(i * 2 + 901) * 2 * Math.PI;
    const sz = 0.55 * (0.6 + 0.8 * rnd(i * 5 + 903));
    const [x, y] = P(r * Math.cos(a), r * Math.sin(a), dome(r) + 0.2);
    const c = ["#b45309", "#f59e0b", "#fde68a", "#92400e"][Math.floor(rnd(i * 7 + 901) * 4)];
    return <ellipse key={`g${i}`} cx={x} cy={y} rx={sz * Math.max(0.3, cosY)} ry={sz * cosP} fill={c} opacity="0.8" />;
  });

  return (
    <g>
      {cap}
      {sepals}
      {petalLayers}
      {body}
      <path d={poly(ring(R_DISC, 3.2))} fill={`url(#${id}-dc)`} stroke="#b45309" strokeWidth="0.6" />
      {grain}
    </g>
  );
}
