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

const EYE = "#3d1c14";
const CREAM = "#fdebd3";
const CREAM_RIM = mix(CREAM, "#7a4a30", 0.3);
const CHEEK = "#f9c5bc";
const HEART = "M0 18C-30 -2 -28 -28 -12 -28C-5 -28 0 -22 0 -18C0 -22 5 -28 12 -28C28 -28 30 -2 0 18Z";
const HEAD = "M-80 -140C-80 -190 -44 -214 0 -214C44 -214 80 -190 80 -140C80 -104 46 -84 0 -84C-46 -84 -80 -104 -80 -140Z";

function Ear({ s, t, sw }) {
  return (
    <g transform={`translate(${s * 66} -190)`}>
      <circle r="17" fill={t.base} {...sw} />
      <circle cx={-s * 2} cy="1" r="9" fill={t.dark} />
    </g>
  );
}

function Foot({ s, t, sw }) {
  return (
    <g transform={`translate(${s * 26} -5)`}>
      <ellipse rx="19" ry="11" fill={t.dark} {...sw} />
      <ellipse cx={-s * 5} cy="-3" rx="6" ry="3" fill="#ffffff" opacity="0.18" />
    </g>
  );
}

function Arm({ t, sw }) {
  return (
    <g>
      <ellipse cx="0" cy="22" rx="12" ry="27" fill={t.arm} {...sw} />
      <ellipse cx="-3" cy="12" rx="3.5" ry="9" fill="#ffffff" opacity="0.2" />
    </g>
  );
}

export function Otter({ color = "#b98a72", heart = true, wave = false, armAngle = -130, tilt = 0, tail = 0 }) {
  const t = {
    base: color,
    dark: mix(color, "#2b1209", 0.45),
    arm: mix(color, "#2b1209", 0.3),
    rim: mix(color, "#3a160f", 0.72),
  };
  const sw = { stroke: t.rim, strokeWidth: 2.8, strokeLinejoin: "round", strokeLinecap: "round" };
  return (
    <g>
      <g transform={`rotate(${tail} 46 -30)`}>
        <path d="M44 -26C70 -28 90 -48 88 -72C86 -82 72 -76 62 -64C54 -54 46 -46 40 -38Z" fill={t.dark} {...sw} />
        <ellipse cx="68" cy="-60" rx="9" ry="3.5" transform="rotate(-50 68 -60)" fill="#ffffff" opacity="0.16" />
      </g>

      <Foot s={-1} t={t} sw={sw} />
      <Foot s={1} t={t} sw={sw} />

      <path d="M-30 -104C-56 -96 -62 -56 -56 -26C-52 -8 -38 -3 -22 -3H22C38 -3 52 -8 56 -26C62 -56 56 -96 30 -104Z" fill={t.base} {...sw} />
      <path d="M30 -104C56 -96 62 -56 56 -26C52 -8 38 -3 22 -3C40 -14 46 -60 30 -104Z" fill={t.rim} opacity="0.1" />
      <ellipse cx="0" cy="-44" rx="31" ry="36" fill={CREAM} stroke={CREAM_RIM} strokeWidth="1.6" />

      {heart && (
        <g>
          <g transform="translate(0 -50) scale(0.98)">
            <path d={HEART} fill="#f4a6b4" stroke={mix("#f4a6b4", "#7a2a3a", 0.45)} strokeWidth="2.6" strokeLinejoin="round" />
            <path d={HEART} fill="#ffffff" opacity="0.35" transform="translate(-5 -6) scale(0.45)" />
          </g>
          <g transform="translate(-50 -84) rotate(-28)"><Arm t={t} sw={sw} /></g>
          <g transform="translate(50 -84) rotate(28)"><Arm t={t} sw={sw} /></g>
        </g>
      )}

      {wave && (
        <g>
          <g transform="translate(-50 -84) rotate(10)"><Arm t={t} sw={sw} /></g>
          <g transform={`translate(50 -84) rotate(${armAngle})`}><Arm t={t} sw={sw} /></g>
        </g>
      )}

      <g transform={`rotate(${tilt} 0 -86)`}>
        <Ear s={-1} t={t} sw={sw} />
        <Ear s={1} t={t} sw={sw} />
        <path d={HEAD} fill={t.base} {...sw} />
        <path d="M80 -140C80 -190 44 -214 0 -214C50 -200 66 -150 44 -104C34 -90 18 -85 0 -84C46 -84 80 -104 80 -140Z" fill={t.rim} opacity="0.1" />
        <path d="M-80 -140C-60 -150 -30 -140 0 -143C30 -146 60 -150 80 -140C80 -104 46 -84 0 -84C-46 -84 -80 -104 -80 -140Z" fill={CREAM} />
        <path d={HEAD} fill="none" {...sw} />
        <ellipse cx="-42" cy="-196" rx="17" ry="6" transform="rotate(-25 -42 -196)" fill="#ffffff" opacity="0.35" />

        <ellipse cx="-52" cy="-122" rx="13" ry="10" fill={CHEEK} opacity="0.9" />
        <ellipse cx="52" cy="-122" rx="13" ry="10" fill={CHEEK} opacity="0.9" />
        {[-33, 33].map((x) => (
          <g key={x}>
            <circle cx={x} cy="-142" r="8.5" fill={EYE} />
            <circle cx={x - 2.5} cy="-145" r="2.6" fill="#ffffff" />
          </g>
        ))}
        <path d="M-7 -132Q0 -137 7 -132Q5 -125 0 -124Q-5 -125 -7 -132Z" fill={EYE} />
        <path d="M-11 -118Q-6 -110 0 -118Q6 -110 11 -118" stroke={EYE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </g>
  );
}

export default Otter;
