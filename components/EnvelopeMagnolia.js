// Magnolia PATTERN for the letter envelope, drawn after the "Pastel Magnolia Envelope Template Set" of
// envelopeforsvg/ (flower + branch decoration only: the bird on the sheet is NOT copied, pattern only).
//
// Used by components/Envelope.js with <Envelope variant="magnolia" />.
//   - drawn in the envelope body space (x -150..150, y -100..100) and clipped by the caller
//   - open magnolia blooms (3 layers of pointed petals), closed buds, taupe branches with small fuzzy buds
//   - flat fills, light from the upper left, shade at the lower right, thin outline in a darker tone
//   - every tone is derived from `p` (the envelope palette made from ONE main color)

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

function branchTones(p) {
  const base = mix("#a88f7e", p.mid, 0.12);
  return { base, dark: mix(base, "#000000", 0.3), light: mix(base, "#ffffff", 0.38) };
}

// one pointed petal from (0,0) pointing up
function Petal({ rot = 0, L = 40, W = 13, fill, p, hi = 0.5, sh = 0.16, bend = 0 }) {
  const d = `M0 0C${-W} ${-L * 0.3} ${-W * 0.85 + bend} ${-L * 0.82} ${bend} ${-L}C${W * 0.85 + bend} ${-L * 0.82} ${W} ${-L * 0.3} 0 0Z`;
  const left = `M0 0C${-W} ${-L * 0.3} ${-W * 0.85 + bend} ${-L * 0.82} ${bend} ${-L}Q${bend * 0.5} ${-L * 0.5} 0 0Z`;
  const right = `M0 0Q${bend * 0.5 + 1} ${-L * 0.5} ${bend} ${-L}C${W * 0.85 + bend} ${-L * 0.82} ${W} ${-L * 0.3} 0 0Z`;
  return (
    <g transform={`rotate(${f2(rot)})`}>
      <path d={d} fill={fill} />
      <path d={left} fill="#ffffff" opacity={hi} />
      <path d={right} fill={p.rim} opacity={sh} />
      <path d={`M0 ${-L * 0.1}Q${bend * 0.4} ${-L * 0.5} ${bend * 0.9} ${-L * 0.86}`} stroke={p.rim} strokeWidth="0.45" strokeOpacity="0.35" fill="none" strokeLinecap="round" />
      <path d={`M${-W * 0.2} ${-L * 0.2}Q${-W * 0.35} ${-L * 0.5} ${-W * 0.2 + bend * 0.6} ${-L * 0.78}`} stroke={p.rim} strokeWidth="0.35" strokeOpacity="0.22" fill="none" strokeLinecap="round" />
      <path d={d} fill="none" stroke={p.rim} strokeWidth="0.6" strokeOpacity="0.55" strokeLinejoin="round" />
    </g>
  );
}

// Open magnolia bloom. Origin = base of the flower, it opens upward (rotate to aim it).
export function MagnoliaBloom({ p, s = 1, seed = 1, rot = 0 }) {
  const br = branchTones(p);
  const j = (m, a) => (rnd(seed * 5.3 + m) - 0.5) * a;
  const back = [-74, -37, 0, 37, 74];
  const mid = [-56, -19, 19, 56];
  const front = [-32, 0, 32];
  return (
    <g transform={`rotate(${f2(rot)}) scale(${s})`}>
      {back.map((a, i) => (
        <Petal key={`b${i}`} rot={a + j(i, 8)} L={52 + j(i + 20, 8) - Math.abs(a) * 0.1} W={16} fill={mix(p.mid, p.light, 0.2)} p={p} hi={0.3} sh={0.2} bend={a * 0.1} />
      ))}
      {mid.map((a, i) => (
        <Petal key={`m${i}`} rot={a + j(i + 40, 8)} L={47 + j(i + 60, 6) - Math.abs(a) * 0.08} W={16} fill={mix(p.light, p.mid, 0.4)} p={p} hi={0.4} sh={0.14} bend={a * 0.08} />
      ))}
      {front.map((a, i) => (
        <Petal key={`f${i}`} rot={a + j(i + 80, 6)} L={38 + j(i + 90, 5)} W={15} fill={mix(p.light, p.pale, 0.35)} p={p} hi={0.5} sh={0.1} bend={a * 0.06} />
      ))}
      <ellipse cx="0" cy="-4" rx="4" ry="5" fill={br.light} stroke={br.dark} strokeWidth="0.5" strokeOpacity="0.6" />
      <ellipse cx="-1" cy="-5" rx="1.4" ry="2.2" fill="#ffffff" opacity="0.4" />
    </g>
  );
}

// Closed bud on its own short stalk. Origin = base of the bud, pointing up.
export function MagnoliaBud({ p, s = 1, rot = 0 }) {
  const br = branchTones(p);
  const d = "M0 0C-9 -6 -9.5 -24 0 -36C9.5 -24 9 -6 0 0Z";
  return (
    <g transform={`rotate(${f2(rot)}) scale(${s})`}>
      <path d={d} fill={mix(p.mid, p.light, 0.4)} />
      <path d="M0 0C-9 -6 -9.5 -24 0 -36Q-3 -18 0 0Z" fill="#ffffff" opacity="0.4" />
      <path d="M0 0Q3 -18 0 -36C9.5 -24 9 -6 0 0Z" fill={p.rim} opacity="0.16" />
      <path d="M0 -4Q-1 -20 0 -33" stroke={p.rim} strokeWidth="0.45" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
      <path d={d} fill="none" stroke={p.rim} strokeWidth="0.6" strokeOpacity="0.55" strokeLinejoin="round" />
      <path d="M-6.5 -3C-8 -12 -4 -17 -1 -16C-3 -12 -3 -7 0 -1Z" fill={br.base} opacity="0.9" />
      <path d="M6.5 -3C8 -12 4 -17 1 -16C3 -12 3 -7 0 -1Z" fill={br.dark} opacity="0.75" />
      <ellipse cx="0" cy="0.5" rx="5" ry="2.6" fill={br.base} stroke={br.dark} strokeWidth="0.5" strokeOpacity="0.6" />
    </g>
  );
}

function Branch({ d, w = 2.4, p }) {
  const br = branchTones(p);
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={br.dark} strokeWidth={w + 0.9} strokeOpacity="0.55" />
      <path d={d} stroke={br.base} strokeWidth={w} />
      <path d={d} stroke={br.light} strokeWidth={w * 0.34} strokeOpacity="0.8" transform="translate(-0.35 -0.45)" />
    </g>
  );
}

// small fuzzy bud on a twig tip
function Fuzz({ x, y, rot = 0, s = 1, p }) {
  const br = branchTones(p);
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)}) scale(${s})`}>
      <ellipse cx="0" cy="-5" rx="3.2" ry="5.6" fill={br.base} stroke={br.dark} strokeWidth="0.5" strokeOpacity="0.6" />
      <ellipse cx="-1" cy="-6" rx="1.1" ry="3.2" fill={br.light} opacity="0.7" />
    </g>
  );
}

export function MagnoliaPattern({ p, seed = 1 }) {
  const j = (m, a) => (rnd(seed * 3.7 + m) - 0.5) * a;
  return (
    <g>
      {/* ---------- bottom-left cluster ---------- */}
      <Branch d="M-152 64Q-128 56 -98 62T-50 84" w={2.6} p={p} />
      <Branch d="M-104 62Q-96 44 -84 30" w={1.6} p={p} />
      <Branch d="M-72 86Q-60 78 -46 80" w={1.5} p={p} />
      <g transform="translate(-98 62)">
        <MagnoliaBloom p={p} s={1.45} seed={seed} rot={22 + j(1, 8)} />
      </g>
      <g transform="translate(-56 82)">
        <MagnoliaBloom p={p} s={1.2} seed={seed + 3} rot={52 + j(2, 8)} />
      </g>
      <g transform="translate(-122 92)">
        <MagnoliaBloom p={p} s={1.1} seed={seed + 5} rot={-14 + j(3, 8)} />
      </g>
      <g transform="translate(-84 30)">
        <MagnoliaBud p={p} s={1.25} rot={8 + j(4, 8)} />
      </g>
      <Fuzz x={-40} y={82} rot={74} s={0.9} p={p} />
      <Fuzz x={-34} y={94} rot={104} s={0.8} p={p} />

      {/* ---------- top-right cluster (visible when the flap is open) ---------- */}
      <Branch d="M152 -80Q128 -72 106 -56T62 -58" w={2.4} p={p} />
      <Branch d="M106 -56Q100 -80 84 -94" w={1.4} p={p} />
      <Branch d="M62 -66Q50 -74 40 -72" w={1.3} p={p} />
      <g transform="translate(106 -56)">
        <MagnoliaBloom p={p} s={1.3} seed={seed + 7} rot={200 + j(5, 8)} />
      </g>
      <g transform="translate(134 -38)">
        <MagnoliaBloom p={p} s={1.1} seed={seed + 9} rot={168 + j(6, 8)} />
      </g>
      <g transform="translate(66 -58)">
        <MagnoliaBud p={p} s={1.05} rot={180 + 60 + j(7, 8)} />
      </g>
      <Fuzz x={84} y={-94} rot={-24} s={0.85} p={p} />
      <Fuzz x={40} y={-72} rot={-80} s={0.8} p={p} />
      <Fuzz x={46} y={-60} rot={-110} s={0.7} p={p} />
    </g>
  );
}

export default MagnoliaPattern;
