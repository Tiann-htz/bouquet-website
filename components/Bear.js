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

const EYE = "#4a2218";
const HEART = "M0 18C-30 -2 -28 -28 -12 -28C-5 -28 0 -22 0 -18C0 -22 5 -28 12 -28C28 -28 30 -2 0 18Z";

function Ear({ s, t, sw }) {
  return (
    <g transform={`translate(${s * 62} -204)`}>
      <circle r="24" fill={t.base} {...sw} />
      <circle cx={-s * 3} cy="1" r="13" fill={t.dark} />
      <ellipse cx={-s * 4} cy="-4" rx="5" ry="3" fill="#ffffff" opacity="0.18" />
    </g>
  );
}

function Foot({ s, t, sw }) {
  return (
    <g transform={`translate(${s * 25} -4)`}>
      <ellipse rx="21" ry="13" fill={t.base} {...sw} />
      <ellipse cx={-s * 6} cy="-4" rx="8" ry="4" fill="#ffffff" opacity="0.22" />
    </g>
  );
}

function Arm({ t, sw }) {
  return (
    <g>
      <ellipse cx="0" cy="22" rx="12" ry="27" fill={t.base} {...sw} />
      <ellipse cx="-3" cy="12" rx="3.5" ry="9" fill="#ffffff" opacity="0.22" />
    </g>
  );
}

export function Bear({ color = "#dba58a", heart = true, wave = false, armAngle = -130, tilt = 0 }) {
  const t = {
    base: color,
    light: mix(color, "#ffffff", 0.45),
    dark: mix(color, "#2b1209", 0.72),
    cheek: mix(color, "#ffcf9e", 0.85),
    rim: mix(color, "#3a160f", 0.68),
  };
  const sw = { stroke: t.rim, strokeWidth: 2.8, strokeLinejoin: "round", strokeLinecap: "round" };
  return (
    <g>
      <Foot s={-1} t={t} sw={sw} />
      <Foot s={1} t={t} sw={sw} />

      <path d="M-34 -94C-56 -88 -62 -52 -54 -22C-50 -6 -36 -3 -22 -3H22C36 -3 50 -6 54 -22C62 -52 56 -88 34 -94Z" fill={t.base} {...sw} />
      <path d="M34 -94C56 -88 62 -52 54 -22C50 -6 36 -3 22 -3C40 -14 46 -50 34 -94Z" fill={t.rim} opacity="0.1" />

      {heart && (
        <g>
          <g transform="translate(0 -50) scale(0.98)">
            <path d={HEART} fill="#ffc48c" stroke={mix("#ffc48c", "#7a3510", 0.45)} strokeWidth="2.6" strokeLinejoin="round" />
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
        <path d="M-84 -146C-84 -196 -44 -218 0 -218C44 -218 84 -196 84 -146C84 -104 48 -82 0 -82C-48 -82 -84 -104 -84 -146Z" fill={t.base} {...sw} />
        <path d="M84 -146C84 -196 44 -218 0 -218C52 -204 66 -150 44 -104C34 -90 18 -83 0 -82C48 -82 84 -104 84 -146Z" fill={t.rim} opacity="0.1" />
        <ellipse cx="-46" cy="-193" rx="17" ry="7" transform="rotate(-30 -46 -193)" fill="#ffffff" opacity="0.38" />

        <ellipse cx="-52" cy="-126" rx="17" ry="14" fill={t.cheek} />
        <ellipse cx="52" cy="-126" rx="17" ry="14" fill={t.cheek} />
        {[-33, 33].map((x) => (
          <g key={x}>
            <circle cx={x} cy="-146" r="8.5" fill={EYE} />
            <circle cx={x - 2.5} cy="-149" r="2.6" fill="#ffffff" />
          </g>
        ))}
        <path d="M-10 -136Q-5 -127 0 -135Q5 -127 10 -136" stroke={EYE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </g>
  );
}

export default Bear;
