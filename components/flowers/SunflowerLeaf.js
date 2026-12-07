// Sunflower leaf, drawn after the photos: one broad, heart-shaped blade with a pointed tip,
// coarsely serrated edges, three strong veins fanning out from the base, a net of fine veins,
// and a long, slightly curved petiole. Deep, matte green with a lighter petiole.
// Points up from (0,0) (stem attach point = bottom of the petiole). Height ~110.
// props: flip (mirror), tone ("fresh" | "deep"), tilt (degrees the blade leans from the petiole)

const TONES = {
  fresh: { base: "#4a8f34", light: "#86c26a", dark: "#1f4d1c", vein: "#cfe8a8", stalk: "#7fa63f" },
  deep: { base: "#3d7a2c", light: "#74b05a", dark: "#173d17", vein: "#bfdc9a", stalk: "#6a8f35" },
};

const f = (n) => n.toFixed(2);
const rnd = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Blade pointing up from (0,0): length L, half-width W, bend curves the midrib sideways.
function Blade({ L, W, bend = 0, teeth = 15, c }) {
  const mx = (t) => bend * t * t;
  const y = (t) => -L * t;
  // heart/ovate: lobes at the base, widest near 28%, pointed tip
  const hw = (t) => W * (0.5 * Math.pow(1 - t, 3) + Math.pow(Math.sin(Math.PI * Math.pow(t, 0.78)), 0.62)) * (1 - 0.35 * Math.pow(t, 3)) * 0.9;
  const tooth = (t, shift = 0) => {
    if (t < 0.12 || t > 0.97) return 0;
    const ph = (t * teeth + shift) % 1;
    return W * 0.07 * ph * Math.sqrt(Math.sin(Math.PI * t));
  };
  const N = teeth * 3;
  const R = [];
  const Lf = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    R.push([mx(t) + hw(t) + tooth(t), y(t)]);
    Lf.push([mx(t) - hw(t) - tooth(t, 0.4), y(t)]);
  }
  const s = (a) => a.map((p) => `${f(p[0])} ${f(p[1])}`);
  const outline = `M${s(R).join("L")}L${s([...Lf].reverse()).join("L")}Z`;
  const rightHalf = `M${f(mx(0))} 0L${s(R).join("L")}L${f(mx(1))} ${f(y(1))}Z`;
  const leftHalf = `M${f(mx(0))} 0L${s(Lf).join("L")}L${f(mx(1))} ${f(y(1))}Z`;
  const rib = `M${f(mx(0))} 0Q${f(mx(0.5))} ${f(y(0.5))} ${f(mx(0.96))} ${f(y(0.96))}`;

  // three strong veins from the base: the midrib plus one fanning out to each side
  const base = [];
  for (const sg of [1, -1]) {
    const ex = mx(0.5) + sg * hw(0.5) * 0.9;
    base.push(<path key={`b${sg}`} d={`M0 -1Q${f(sg * W * 0.4)} ${f(-L * 0.12)} ${f(ex)} ${f(y(0.5))}`} />);
  }
  // side veins off the midrib
  const veins = [];
  for (let k = 0; k < 6; k++) {
    const t0 = 0.22 + k * 0.11;
    const t1 = Math.min(0.92, t0 + 0.15);
    for (const sg of [1, -1]) {
      const sx = mx(t0);
      const ex = mx(t1) + sg * hw(t1) * 0.85;
      veins.push(<path key={`v${k}${sg}`} d={`M${f(sx)} ${f(y(t0))}Q${f((sx + ex) / 2)} ${f((y(t0) + y(t1)) / 2 + L * 0.02)} ${f(ex)} ${f(y(t1))}`} />);
    }
  }
  // fine net of cross veins
  const fine = [];
  for (let k = 0; k < 20; k++) {
    const t0 = 0.14 + k * 0.04;
    for (const sg of [1, -1]) {
      const sx = mx(t0) + sg * hw(t0) * 0.25;
      const t1 = Math.min(0.94, t0 + 0.05);
      const ex = mx(t1) + sg * hw(t1) * (0.55 + 0.2 * rnd(k * 3 + (sg > 0 ? 1 : 2)));
      fine.push(<path key={`f${k}${sg}`} d={`M${f(sx)} ${f(y(t0))}L${f(ex)} ${f(y(t1 + 0.04))}`} />);
    }
  }

  return (
    <g>
      <path d={outline} fill={c.base} />
      <path d={leftHalf} fill={c.light} opacity="0.28" />
      <path d={rightHalf} fill={c.dark} opacity="0.3" />
      <g stroke={c.vein} strokeWidth="0.25" strokeOpacity="0.25" fill="none" strokeLinecap="round">{fine}</g>
      <g stroke={c.vein} strokeWidth="0.55" strokeOpacity="0.5" fill="none" strokeLinecap="round">{veins}</g>
      <g stroke={c.vein} strokeWidth="0.9" strokeOpacity="0.65" fill="none" strokeLinecap="round">{base}</g>
      <path d={rib} stroke={c.vein} strokeWidth="1.3" strokeOpacity="0.85" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={c.dark} strokeWidth="0.5" strokeOpacity="0.7" strokeLinejoin="round" />
    </g>
  );
}

export default function SunflowerLeaf({ flip = false, tone = "fresh", tilt = 14 }) {
  const c = TONES[tone] || TONES.fresh;
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      {/* long petiole, curved, ends where the blade begins */}
      <path d="M0 0C-1 -14 2 -26 6 -36" stroke={c.stalk} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M0 0C-1 -14 2 -26 6 -36" stroke="#d9e8a0" strokeWidth="0.6" strokeOpacity="0.6" fill="none" strokeLinecap="round" />
      <g transform={`translate(6 -36) rotate(${tilt})`}>
        <Blade L={74} W={36} bend={-6} teeth={15} c={c} />
      </g>
    </g>
  );
}
