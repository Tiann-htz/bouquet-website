// Tulip leaves, drawn after the tulip sample: long, smooth, lance-shaped blades that clasp the
// stem at the base, widen a little above it, then taper to a point and arch outward.
// Points up from (0,0) (stem attach point). Pair height ~110.
// props: flip (mirror), pair (true = two blades, false = a single blade), tone ("fresh" | "deep")

const TONES = {
  fresh: { base: "#3fae3a", light: "#8fe07a", dark: "#15691f", rib: "#c7f5a8" },
  deep: { base: "#2f9a3a", light: "#6fd06a", dark: "#0f4d26", rib: "#b5ecb0" },
};

const f = (n) => n.toFixed(2);

// One blade. L = length, W = max half-width, out = how far the tip arches sideways (sign = side).
function Blade({ L, W, out, c }) {
  const N = 40;
  // centerline: quadratic curve, leaves the stem almost straight, then arches outward
  const C = (t) => {
    const u = 1 - t;
    const cx = out * 0.15;
    const cy = -L * 0.62;
    return [2 * u * t * cx + t * t * out, 2 * u * t * cy + t * t * -L];
  };
  const tan = (t) => {
    const h = 0.001;
    const a = C(Math.max(0, t - h));
    const b = C(Math.min(1, t + h));
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const m = Math.hypot(dx, dy) || 1;
    return [dx / m, dy / m];
  };
  // clasps the stem (narrow), widens, then tapers to a point
  const hw = (t) => W * (0.2 * (1 - t) + Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.9)) * (1 - 0.1 * t);
  const side = (s, t0 = 0, t1 = 1) => {
    const pts = [];
    const n = Math.max(2, Math.round(N * (t1 - t0)));
    for (let k = 0; k <= n; k++) {
      const t = t0 + ((t1 - t0) * k) / n;
      const [x, y] = C(t);
      const [tx, ty] = tan(t);
      const w = hw(t) * s;
      pts.push([x + -ty * w, y + tx * w]);
    }
    return pts;
  };
  const str = (a) => a.map((p) => `${f(p[0])} ${f(p[1])}`);
  const A = side(1);
  const B = side(-1);
  const outline = `M${str(A).join("L")}L${str([...B].reverse()).join("L")}Z`;
  const half = (P) => {
    const mid = Array.from({ length: N + 1 }, (_, k) => C(k / N));
    return `M${str(P).join("L")}L${str([...mid].reverse()).join("L")}Z`;
  };
  const line = (s, k, t0 = 0.08, t1 = 0.92) => {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const t = t0 + ((t1 - t0) * i) / 18;
      const [x, y] = C(t);
      const [tx, ty] = tan(t);
      const w = hw(t) * k * s;
      pts.push([x + -ty * w, y + tx * w]);
    }
    return `M${str(pts).join("L")}`;
  };
  const rib = `M${str(Array.from({ length: N }, (_, k) => C(k / N / 1.02 / 1)).slice(0, N)).join("L")}`;

  return (
    <g>
      <path d={outline} fill={c.base} />
      <path d={half(A)} fill={c.light} opacity="0.32" />
      <path d={half(B)} fill={c.dark} opacity="0.3" />
      {[0.35, 0.65].flatMap((k) => [1, -1].map((s) => (
        <path key={`${k}${s}`} d={line(s, k)} stroke={c.rib} strokeWidth="0.35" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
      )))}
      <path d={rib} stroke={c.rib} strokeWidth="0.9" strokeOpacity="0.75" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={c.dark} strokeWidth="0.45" strokeOpacity="0.6" strokeLinejoin="round" />
    </g>
  );
}

export default function TulipLeaf({ flip = false, pair = true, tone = "fresh" }) {
  const c = TONES[tone] || TONES.fresh;
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      {pair ? (
        <>
          {/* back blade (right, shorter) drawn first, front blade (left, longer) on top */}
          <g transform="translate(1 0)"><Blade L={92} W={11} out={30} c={c} /></g>
          <g transform="translate(-1 0)"><Blade L={108} W={12.5} out={-34} c={c} /></g>
        </>
      ) : (
        <Blade L={104} W={12} out={-30} c={c} />
      )}
    </g>
  );
}
