// Carnation FILLER flower, drawn after the assembled stem of
// fillerforsvg/Carnation Botanical Assembly Sheet.png
//
// One self-contained export: <Carnation color id />
//   - base of the stem at (0,0), points up, about 365 tall and 180 wide (head radius ~88, centered at (0,-292))
//   - the flower brings its own calyx, stem (with nodes) and 3 leaves, so it can be dropped straight into a bouquet
//   - gradients are defined inside the component; they are keyed by color, so several carnations of the same
//     color on one page share them and different colors never clash. `id` is optional (only for custom prefixes).
// Use it behind or beside the main flowers, e.g. translate + rotate + scale(0.5).

const G = {
  base: "#8da363",
  dark: "#5f7a45",
  deep: "#4a6338",
  light: "#c3d29a",
  pale: "#b4c68a",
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

// ---------------------------------------------------------------------------------------------
// Fan petal in its own plane: u across (about -1..1), v along (0 = claw, 1 = rim). Narrow claw that flares out
// with concave sides, then a rim of rounded scallops separated by small notches (the frilly carnation edge).
function fanShape({ lobes = 6, scallop = 0.1, skew = 0, per = 5, shoulder = 0.5 } = {}) {
  const side = 6;
  const edge = (t) => 0.06 + 0.86 * Math.pow(t, 1.4);
  const left = [];
  const right = [];
  for (let k = 0; k <= side; k++) {
    const t = k / side;
    const v = t * shoulder;
    left.push([-edge(t) + skew * v, v]);
    right.push([edge(t) + skew * v, v]);
  }
  const N = lobes * per;
  const cy = shoulder * 0.7;
  const arc = [];
  for (let k = 0; k <= N; k++) {
    const phi = Math.PI - (k / N) * Math.PI;
    const m = 1 - scallop * (1 - Math.abs(Math.sin(lobes * phi)));
    const qx = 0.92 * Math.cos(phi);
    const qy = shoulder + (1 - shoulder) * Math.sin(phi);
    const y = cy + (qy - cy) * m;
    arc.push([qx * m + skew * y, y]);
  }
  const tips = [];
  for (let j = 0; j < lobes; j++) {
    const phi = ((j + 0.5) * Math.PI) / lobes;
    const qy = shoulder + (1 - shoulder) * Math.sin(phi);
    tips.push([0.92 * Math.cos(phi) + skew * qy, qy]);
  }
  return { outline: [...left, ...arc, ...[...right].reverse()], arc, tips };
}

function veinPts(tip, n = 3) {
  const e = [tip[0] * 0.94, tip[1] * 0.92];
  const c = [e[0] * 0.2, e[1] * 0.5];
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const m = 1 - t;
    pts.push([2 * m * t * c[0] + t * t * e[0], m * m * 0.04 + 2 * m * t * c[1] + t * t * e[1]]);
  }
  return pts;
}

// ruffle rings from the outside in: n petals, petal length Lp, half width Wp, start radius rb, shadow strength
const RINGS = [
  { n: 11, off: 0.0, Lp: 80, Wp: 31, rb: 8, lobes: 7, sh: 0.0 },
  { n: 10, off: 0.5, Lp: 63, Wp: 25, rb: 7, lobes: 6, sh: 0.1 },
  { n: 9, off: 0.2, Lp: 47, Wp: 19, rb: 6, lobes: 6, sh: 0.2 },
  { n: 7, off: 0.7, Lp: 33, Wp: 14.5, rb: 4, lobes: 5, sh: 0.3 },
  { n: 6, off: 0.35, Lp: 21, Wp: 10, rb: 2.5, lobes: 4, sh: 0.4 },
];

function Head({ color, gid }) {
  const deep = mix(color, "#c23d66", 0.45);
  const rim = mix(color, "#c23d66", 0.62);
  const veinL = mix(color, "#ffffff", 0.55);
  const veinD = mix(color, "#c23d66", 0.35);
  const petals = [];
  RINGS.forEach((ring, ri) => {
    const items = [];
    for (let i = 0; i < ring.n; i++) {
      const phi = ((i + ring.off) / ring.n) * 360 + (rnd(i * 3 + ri * 17) - 0.5) * 9;
      const down = Math.max(0, -Math.cos((phi * Math.PI) / 180)); // 1 = petal drooping toward the viewer
      const k = (0.92 + 0.16 * rnd(i * 5 + ri * 11)) * (1 + (ri < 2 ? 0.2 * down : 0));
      const shape = fanShape({
        lobes: ring.lobes + (rnd(i + ri * 7) > 0.65 ? 1 : 0),
        scallop: 0.09 + 0.06 * rnd(i + 90 + ri),
        skew: (rnd(i * 2 + ri) - 0.5) * 0.35,
        per: 5,
      });
      items.push({ phi, down, k, shape, i, key: -Math.cos((phi * Math.PI) / 180) });
    }
    items.sort((a, b) => a.key - b.key); // back petals first
    items.forEach((it) => {
      const Lp = ring.Lp * it.k;
      const Wp = ring.Wp * (0.94 + 0.12 * rnd(it.i * 4 + ri));
      const to = (p) => [p[0] * Wp, -p[1] * Lp];
      const out = it.shape.outline.map(to);
      const d = poly(out);
      petals.push(
        <g key={`p${ri}-${it.i}`} transform={`translate(0 ${f2((ri < 2 ? 5 : 2) * it.down)}) rotate(${f2(it.phi)})`}>
          <g transform={`translate(0 ${-ring.rb})`}>
            <path d={d} fill={`url(#${gid}-pg)`} />
            {ring.sh > 0 && <path d={d} fill={deep} opacity={ring.sh * 0.55} />}
            {it.shape.tips.map((t, j) => (
              <path
                key={j}
                d={polyline(veinPts(t).map(to))}
                stroke={j % 2 ? veinL : veinD}
                strokeWidth="0.55"
                strokeOpacity={j % 2 ? 0.55 : 0.4}
                fill="none"
                strokeLinecap="round"
              />
            ))}
            <path d={polyline(it.shape.arc.map(to))} stroke={veinL} strokeWidth="1.5" strokeOpacity="0.35" fill="none" strokeLinejoin="round" transform="translate(0 2)" />
            <path d={d} fill="none" stroke={rim} strokeWidth="0.7" strokeOpacity="0.7" strokeLinejoin="round" />
          </g>
        </g>
      );
    });
  });

  return (
    <g transform="translate(0 -292) scale(1 0.82)">
      {petals}
      {/* tight swirl in the middle */}
      <ellipse cx="0" cy="0" rx="6.5" ry="5.5" fill={deep} opacity="0.85" />
      <path d="M-5 1C-4 -5 4 -5 5 0C4 5 -2 6 -5 2" stroke={rim} strokeWidth="0.8" strokeOpacity="0.7" fill="none" strokeLinecap="round" />
      <path d="M-2 0C-1 -2 2 -2 2 0" stroke={rim} strokeWidth="0.7" strokeOpacity="0.7" fill="none" strokeLinecap="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
// Pointed leaf / sepal pointing up from (0,0). bend curves the tip to the right (negative = left).
function Leaf({ L = 100, W = 15, bend = 10, rot = 0, x = 0, y = 0, fill = G.base, veins = true }) {
  const N = 22;
  const rp = [];
  const lp = [];
  const mid = [];
  const hw = (t) => W * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.85) * (1 - 0.15 * t);
  const mx = (t) => bend * t * t;
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    rp.push([mx(t) + hw(t), -L * t]);
    lp.push([mx(t) - hw(t), -L * t]);
    if (k <= N - 1) mid.push([mx(t), -L * t]);
  }
  const outline = poly([...lp, ...[...rp].reverse()]);
  const sv = [];
  if (veins) {
    for (let k = 0; k < 6; k++) {
      const t0 = 0.14 + k * 0.12;
      const t1 = Math.min(0.92, t0 + 0.17);
      for (const s of [1, -1]) {
        const sx = mx(t0);
        const sy = -L * t0;
        const ex = mx(t1) + s * hw(t1) * 0.82;
        const ey = -L * t1;
        sv.push(<path key={`${k}${s}`} d={`M${f2(sx)} ${f2(sy)}Q${f2(sx + s * hw(t0) * 0.5)} ${f2(sy + (ey - sy) * 0.4)} ${f2(ex)} ${f2(ey)}`} />);
      }
    }
  }
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})`}>
      <path d={outline} fill={fill} />
      <path d={poly([[0, 0], ...lp, [mx(1), -L]])} fill={G.light} opacity="0.3" />
      <path d={poly([[0, 0], ...rp, [mx(1), -L]])} fill={G.dark} opacity="0.3" />
      {veins && (
        <g stroke={G.light} strokeWidth="0.45" strokeOpacity="0.55" fill="none" strokeLinecap="round">{sv}</g>
      )}
      <path d={polyline(mid)} stroke={G.light} strokeWidth={Math.max(0.5, W * 0.1)} strokeOpacity="0.85" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={G.deep} strokeWidth="0.55" strokeOpacity="0.65" strokeLinejoin="round" />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------
const SPINE = [[26, 0], [8, -60], [-12, -118], [0, -180]];
function bez(t) {
  const m = 1 - t;
  const f = (i) => m * m * m * SPINE[0][i] + 3 * m * m * t * SPINE[1][i] + 3 * m * t * t * SPINE[2][i] + t * t * t * SPINE[3][i];
  return [f(0), f(1)];
}
function bezD(t) {
  const m = 1 - t;
  const f = (i) => 3 * m * m * (SPINE[1][i] - SPINE[0][i]) + 6 * m * t * (SPINE[2][i] - SPINE[1][i]) + 3 * t * t * (SPINE[3][i] - SPINE[2][i]);
  return [f(0), f(1)];
}
const NODES = [0.26, 0.5, 0.76];
const stemW = (t) => 5.4 - 1.8 * t;

function Stem() {
  const N = 30;
  const Lp = [];
  const Rp = [];
  const hi = [];
  const lo = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const [x, y] = bez(t);
    const [dx, dy] = bezD(t);
    const len = Math.hypot(dx, dy) || 1;
    const n0 = -dy / len;
    const n1 = dx / len;
    const w = stemW(t) / 2;
    Lp.push([x - n0 * w, y - n1 * w]);
    Rp.push([x + n0 * w, y + n1 * w]);
    hi.push([x - n0 * w * 0.4, y - n1 * w * 0.4]);
    lo.push([x + n0 * w * 0.6, y + n1 * w * 0.6]);
  }
  return (
    <g>
      <path d={poly([...Lp, ...[...Rp].reverse()])} fill={G.base} stroke={G.deep} strokeWidth="0.6" strokeOpacity="0.7" strokeLinejoin="round" />
      <path d={polyline(lo)} stroke={G.dark} strokeWidth="1" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
      <path d={polyline(hi)} stroke={G.light} strokeWidth="1.2" strokeOpacity="0.8" fill="none" strokeLinecap="round" />
      {NODES.map((t) => {
        const [x, y] = bez(t);
        const [dx, dy] = bezD(t);
        const ang = (Math.atan2(dx, -dy) * 180) / Math.PI;
        return (
          <g key={t} transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(ang)})`}>
            <ellipse cx="0" cy="0" rx={stemW(t) * 0.78} ry="3" fill={G.pale} stroke={G.deep} strokeWidth="0.55" strokeOpacity="0.7" />
            <path d={`M${f2(-stemW(t) * 0.6)} -0.4L${f2(stemW(t) * 0.6)} -0.4`} stroke={G.light} strokeWidth="0.6" strokeOpacity="0.8" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

// green cup under the flower: tube + overlapping pointed bracts, like the calyx on the sheet
function Calyx() {
  const body = "M-25 -250C-33 -224 -16 -196 -6 -177L6 -177C16 -196 33 -224 25 -250Z";
  return (
    <g>
      <Leaf x={-15} y={-198} rot={-58} L={24} W={4.8} bend={-2} fill={G.pale} veins={false} />
      <Leaf x={15} y={-198} rot={58} L={24} W={4.8} bend={2} fill={G.pale} veins={false} />
      <path d={body} fill={G.base} stroke={G.deep} strokeWidth="0.7" strokeOpacity="0.75" strokeLinejoin="round" />
      <path d="M-17 -240C-21 -218 -12 -198 -5 -182" stroke={G.light} strokeWidth="1.6" strokeOpacity="0.55" fill="none" strokeLinecap="round" />
      <path d="M18 -240C22 -218 13 -198 6 -182" stroke={G.dark} strokeWidth="1.6" strokeOpacity="0.35" fill="none" strokeLinecap="round" />
      <path d="M0 -245L0 -182" stroke={G.dark} strokeWidth="0.6" strokeOpacity="0.4" strokeLinecap="round" />
      <Leaf x={-9} y={-176} rot={-26} L={50} W={8.6} bend={-3} fill={G.base} veins={false} />
      <Leaf x={9} y={-176} rot={26} L={50} W={8.6} bend={3} fill={G.base} veins={false} />
      <Leaf x={0} y={-175} rot={0} L={54} W={9.4} bend={1} fill={mixG()} veins={false} />
    </g>
  );
}
const mixG = () => mix(G.base, G.light, 0.18);

// ---------------------------------------------------------------------------------------------
export function Carnation({ color = "#f7a0b6", id }) {
  const gid = id || `carn-${color.replace("#", "")}`;
  const a = bez(NODES[0]);
  const b = bez(NODES[1]);
  const c = bez(NODES[2]);
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-pg`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={mix(color, "#ffffff", 0.78)} />
          <stop offset="0.35" stopColor={mix(color, "#ffffff", 0.4)} />
          <stop offset="0.75" stopColor={color} />
          <stop offset="1" stopColor={mix(color, "#c23d66", 0.28)} />
        </linearGradient>
      </defs>
      {/* leaves first, so they sit behind the stem */}
      <Leaf x={c[0]} y={c[1]} rot={36} L={112} W={17} bend={14} />
      <Leaf x={b[0]} y={b[1]} rot={-50} L={106} W={16} bend={-12} />
      <Leaf x={a[0]} y={a[1]} rot={62} L={76} W={13} bend={14} />
      <Stem />
      <Calyx />
      <Head color={color} gid={gid} />
    </g>
  );
}

export default Carnation;
