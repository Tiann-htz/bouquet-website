// Rose leaf, drawn after the reference photo: one compound leaf with a curved center stalk,
// a terminal leaflet, two side pairs on short stalklets, and a tiny leaflet near the base.
// Each leaflet is ovate with a pointed tip, finely serrated edges, a midrib and curved side veins.
// Points up from (0,0) (stem attach point), height ~140. Self-contained: needs no gradient defs.
// props: flip (mirror), tone ("fresh" | "deep")

const TONES = {
  fresh: { base: "#3aa13c", light: "#8be07a", dark: "#14532d", vein: "#d9f99d", stalk: "#3f8a3a" },
  deep: { base: "#2b8a33", light: "#6fcf68", dark: "#0f3d1f", vein: "#bbf7d0", stalk: "#2f6f33" },
};

const f = (n) => n.toFixed(2);
const rnd = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// One leaflet pointing up from (0,0), length L, half-width W, bend curves the midrib sideways.
function Leaflet({ L, W, bend = 0, teeth = 22, seed = 0, c }) {
  const mx = (t) => bend * t * t;
  const y = (t) => -L * t;
  // ovate: widest near 40%, pointed tip
  const hw = (t) => W * 0.82 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.95) * (1 - 0.55 * Math.pow(t, 4));
  // forward-pointing sawtooth, skipped at the very base and tip
  const tooth = (t) => {
    if (t < 0.1 || t > 0.97) return 0;
    const ph = (t * teeth + seed * 0.37) % 1;
    return W * 0.085 * ph * Math.sqrt(Math.sin(Math.PI * t));
  };
  const N = teeth * 3;
  const right = [];
  const left = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const w = hw(t) + tooth(t);
    // left teeth are shifted a little so both sides don't look mirrored
    const wl = hw(t) + tooth(Math.min(1, t + 0.013));
    right.push([mx(t) + w, y(t)]);
    left.push([mx(t) - wl, y(t)]);
  }
  const pts = (a) => a.map((p) => `${f(p[0])} ${f(p[1])}`);
  const outline = `M${pts(right).join("L")}L${pts([...left].reverse()).join("L")}Z`;
  const rightHalf = `M${f(mx(0))} 0L${pts(right).join("L")}L${f(mx(1))} ${f(y(1))}Z`;
  const leftHalf = `M${f(mx(0))} 0L${pts(left).join("L")}L${f(mx(1))} ${f(y(1))}Z`;
  const rib = `M${f(mx(0))} 0Q${f(mx(0.5) * 1)} ${f(y(0.5))} ${f(mx(0.97))} ${f(y(0.97))}`;

  const veins = [];
  for (let k = 0; k < 8; k++) {
    const t0 = 0.1 + k * 0.1;
    const t1 = Math.min(0.93, t0 + 0.14);
    for (const s of [1, -1]) {
      const sx = mx(t0);
      const sy = y(t0);
      const ex = mx(t1) + s * hw(t1) * 0.86;
      const ey = y(t1);
      const cx = (sx + ex) / 2 - s * hw(t1) * 0.05;
      const cy = (sy + ey) / 2 + L * 0.025;
      veins.push(<path key={`v${k}${s}`} d={`M${f(sx)} ${f(sy)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`} />);
    }
  }
  // fine cross-veins for the leafy texture
  const fine = [];
  for (let k = 0; k < 14; k++) {
    const t0 = 0.12 + k * 0.06;
    const t1 = Math.min(0.94, t0 + 0.07);
    for (const s of [1, -1]) {
      const sx = mx(t0) + s * hw(t0) * 0.3;
      const ex = mx(t1) + s * hw(t1) * (0.6 + 0.15 * rnd(k + seed));
      fine.push(<path key={`f${k}${s}`} d={`M${f(sx)} ${f(y(t0))}L${f(ex)} ${f(y(t1))}`} />);
    }
  }

  return (
    <g>
      <path d={outline} fill={c.base} />
      <path d={leftHalf} fill={c.light} opacity="0.3" />
      <path d={rightHalf} fill={c.dark} opacity="0.26" />
      <g stroke={c.vein} strokeWidth="0.25" strokeOpacity="0.28" fill="none" strokeLinecap="round">{fine}</g>
      <g stroke={c.vein} strokeWidth="0.5" strokeOpacity="0.55" fill="none" strokeLinecap="round">{veins}</g>
      <path d={rib} stroke={c.vein} strokeWidth="1.1" strokeOpacity="0.85" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={c.dark} strokeWidth="0.45" strokeOpacity="0.65" strokeLinejoin="round" />
    </g>
  );
}

// Leaflet on a short stalklet: sits at (x, y) on the center stalk, turned by `rot` degrees.
function Attached({ x, y, rot, stalk = 6, c, ...leaflet }) {
  const a = (rot * Math.PI) / 180;
  const ex = Math.sin(a) * stalk;
  const ey = -Math.cos(a) * stalk;
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <path d={`M0 0L${f(ex)} ${f(ey)}`} stroke={c.stalk} strokeWidth="1.2" strokeLinecap="round" />
      <g transform={`translate(${f(ex)} ${f(ey)}) rotate(${rot})`}>
        <Leaflet c={c} {...leaflet} />
      </g>
    </g>
  );
}

export default function RoseLeaf({ flip = false, tone = "fresh" }) {
  const c = TONES[tone] || TONES.fresh;
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      {/* center stalk with a gentle curve */}
      <path d="M0 0C3 -30 -3 -75 -2 -112" stroke={c.stalk} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* tiny leaflet near the base */}
      <Attached x={0.6} y={-18} rot={-72} stalk={5} L={17} W={6.5} bend={-1} teeth={10} seed={3} c={c} />
      {/* lower pair */}
      <Attached x={1} y={-46} rot={-74} stalk={7} L={50} W={19} bend={-4} teeth={24} seed={1} c={c} />
      <Attached x={1} y={-52} rot={66} stalk={7} L={38} W={15} bend={3} teeth={21} seed={5} c={c} />
      {/* upper pair */}
      <Attached x={-1} y={-84} rot={-58} stalk={6} L={42} W={16} bend={-3} teeth={22} seed={2} c={c} />
      <Attached x={-1} y={-80} rot={60} stalk={6} L={50} W={19} bend={4} teeth={24} seed={4} c={c} />
      {/* terminal leaflet */}
      <g transform="translate(-2 -112) rotate(-6)">
        <Leaflet L={56} W={21} bend={-5} teeth={26} seed={6} c={c} />
      </g>
    </g>
  );
}
