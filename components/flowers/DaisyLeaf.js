// Daisy leaves, drawn after the two references. Two variants:
//   "soft"  - smooth, pale, lance-shaped leaf with a gentle fold along the midrib (watercolor daisy)
//   "lobed" - deeper green leaf with forward-pointing lobes along the edge (line-art daisy)
// Points up from (0,0) (stem attach point), height ~72. Self-contained: needs no gradient defs.
// props: variant ("lobed" | "soft"), flip (mirror)

const TONES = {
  lobed: { base: "#4f9a45", light: "#8fd07c", dark: "#1f5a26", vein: "#d3f0b8", stalk: "#4f8a3f" },
  soft: { base: "#a9cf96", light: "#dcefc9", dark: "#78a56b", vein: "#f0f9e2", stalk: "#9bc088" },
};

const f = (n) => n.toFixed(2);

function Blade({ variant, L, W, bend, c }) {
  const lobed = variant === "lobed";
  const n = 4; // lobes per side
  const mx = (t) => bend * t * t;
  const y = (t) => -L * t;
  const env = (t) => W * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.78)), 0.9) * (1 - 0.25 * t);
  // lobed: width ramps up inside each lobe, then drops back, so every lobe points to the tip
  const lobe = (t, shift = 0) => {
    if (!lobed) return 1;
    if (t < 0.12) return 0.7;
    const ph = (t * n * 1.15 + shift) % 1;
    return 0.48 + 0.52 * ph;
  };
  const hw = (t, side) => env(t) * lobe(t, side > 0 ? 0 : 0.3);
  const N = lobed ? 90 : 36;
  const R = [];
  const Lf = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    // soft variant: tiny fine teeth only
    const fine = !lobed && t > 0.15 && t < 0.96 ? 0.35 * ((t * 24) % 1) : 0;
    R.push([mx(t) + hw(t, 1) + fine, y(t)]);
    Lf.push([mx(t) - hw(t, -1) - fine, y(t)]);
  }
  const s = (a) => a.map((p) => `${f(p[0])} ${f(p[1])}`);
  const outline = `M${s(R).join("L")}L${s([...Lf].reverse()).join("L")}Z`;
  const rightHalf = `M${f(mx(0))} 0L${s(R).join("L")}L${f(mx(1))} ${f(y(1))}Z`;
  const leftHalf = `M${f(mx(0))} 0L${s(Lf).join("L")}L${f(mx(1))} ${f(y(1))}Z`;
  const rib = `M${f(mx(0))} 0Q${f(mx(0.5))} ${f(y(0.5))} ${f(mx(0.95))} ${f(y(0.95))}`;

  // one vein per lobe (lobed) or a few faint ones (soft)
  const veins = [];
  const count = lobed ? n : 5;
  for (let k = 0; k < count; k++) {
    const t0 = 0.14 + k * (lobed ? 0.2 : 0.15);
    const t1 = Math.min(0.92, t0 + (lobed ? 0.2 : 0.14));
    for (const sg of [1, -1]) {
      const ex = mx(t1) + sg * env(t1) * (lobed ? 0.8 : 0.7);
      veins.push(
        <path key={`v${k}${sg}`} d={`M${f(mx(t0))} ${f(y(t0))}Q${f((mx(t0) + ex) / 2)} ${f((y(t0) + y(t1)) / 2 + L * 0.02)} ${f(ex)} ${f(y(t1))}`} />
      );
    }
  }

  return (
    <g>
      <path d={outline} fill={c.base} />
      <path d={leftHalf} fill={c.light} opacity={lobed ? 0.28 : 0.55} />
      <path d={rightHalf} fill={c.dark} opacity={lobed ? 0.26 : 0.4} />
      <g stroke={c.vein} strokeWidth={lobed ? 0.5 : 0.4} strokeOpacity={lobed ? 0.5 : 0.6} fill="none" strokeLinecap="round">{veins}</g>
      <path d={rib} stroke={c.vein} strokeWidth={lobed ? 1 : 0.9} strokeOpacity="0.85" fill="none" strokeLinecap="round" />
      <path d={outline} fill="none" stroke={c.dark} strokeWidth="0.45" strokeOpacity={lobed ? 0.65 : 0.5} strokeLinejoin="round" />
    </g>
  );
}

export default function DaisyLeaf({ variant = "lobed", flip = false }) {
  const c = TONES[variant] || TONES.lobed;
  const lobed = variant !== "soft";
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      {/* short petiole where the leaf joins the stem */}
      <path d="M0 0L0 -9" stroke={c.stalk} strokeWidth="1.8" strokeLinecap="round" />
      <g transform="translate(0 -9)">
        {lobed ? <Blade variant="lobed" L={62} W={15} bend={-5} c={c} /> : <Blade variant="soft" L={66} W={10} bend={6} c={c} />}
      </g>
    </g>
  );
}
