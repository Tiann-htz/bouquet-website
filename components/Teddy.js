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

const PINK = "#f7b0b4";
const EYE = "#47291f";
const HEART = "M0 18C-30 -2 -28 -28 -12 -28C-5 -28 0 -22 0 -18C0 -22 5 -28 12 -28C28 -28 30 -2 0 18Z";

function Foot({ s, t, sw }) {
  return (
    <g transform={`translate(${s * 48} -20) scale(${s} 1)`}>
      <ellipse rx="26" ry="20" transform="rotate(-8)" fill={t.base} {...sw} />
      <ellipse cx="-9" cy="-8" rx="10" ry="6" transform="rotate(-20)" fill={t.light} opacity="0.5" />
    </g>
  );
}

function Arm({ t, sw }) {
  return (
    <g>
      <ellipse cx="5" cy="20" rx="14" ry="26" fill={t.base} {...sw} />
      <ellipse cx="0" cy="12" rx="4" ry="10" fill="#ffffff" opacity="0.22" />
      <ellipse cx="5" cy="41" rx="16" ry="13" fill={t.base} {...sw} />
      <path d="M-1 46V50M8 47V51" stroke={t.rim} strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Ear({ s, t, sw }) {
  return (
    <g transform={`translate(${s * 58} -196)`}>
      <circle r="27" fill={t.base} {...sw} />
      <ellipse cx={-s * 2} cy="2" rx="14" ry="13" fill={mix(t.base, t.rim, 0.3)} />
      <ellipse cx={-s * 8} cy="-12" rx="8" ry="4" transform={`rotate(${s * 40} ${-s * 8} -12)`} fill="#ffffff" opacity="0.25" />
    </g>
  );
}

export function Teddy({ color = "#f6c590", armL = 20, armR = 20, heart = true, tilt = 0 }) {
  const t = {
    base: color,
    light: mix(color, "#ffffff", 0.45),
    pale: mix(color, "#ffffff", 0.7),
    rim: mix(color, "#000000", 0.5),
  };
  const sw = { stroke: t.rim, strokeWidth: 2.4, strokeLinejoin: "round" };
  return (
    <g>
      <circle cx="62" cy="-22" r="10" fill={t.base} {...sw} />

      <path d="M-44 -118C-62 -112 -70 -80 -66 -50C-64 -24 -50 -8 0 -8C50 -8 64 -24 66 -50C70 -80 62 -112 44 -118Z" fill={t.base} {...sw} />
      <path d="M44 -118C62 -112 70 -80 66 -50C64 -24 50 -8 0 -8C30 -16 50 -40 44 -118Z" fill={t.rim} opacity="0.1" />
      <ellipse cx="0" cy="-52" rx="30" ry="34" fill={t.pale} />

      <Foot s={-1} t={t} sw={sw} />
      <Foot s={1} t={t} sw={sw} />

      {heart && (
        <g transform="translate(0 -62) scale(1.55)">
          <path d={HEART} fill={PINK} stroke={mix(PINK, "#7a2030", 0.4)} strokeWidth="2" strokeLinejoin="round" />
          <path d={HEART} fill="#ffffff" opacity="0.35" transform="translate(-5 -6) scale(0.45)" />
        </g>
      )}

      <g transform={`translate(-46 -104) scale(-1 1) rotate(${armL})`}><Arm t={t} sw={sw} /></g>
      <g transform={`translate(46 -104) rotate(${armR})`}><Arm t={t} sw={sw} /></g>

      <g transform={`translate(0 -10) rotate(${tilt} 0 -100)`}>
        <Ear s={-1} t={t} sw={sw} />
        <Ear s={1} t={t} sw={sw} />
        <path d="M-72 -150C-72 -200 -36 -214 0 -214C36 -214 72 -200 72 -150C72 -106 40 -88 0 -88C-40 -88 -72 -106 -72 -150Z" fill={t.base} {...sw} />
        <path d="M72 -150C72 -200 36 -214 0 -214C46 -200 56 -150 36 -110C28 -98 14 -90 0 -88C40 -88 72 -106 72 -150Z" fill={t.rim} opacity="0.1" />
        <ellipse cx="-42" cy="-186" rx="18" ry="8" transform="rotate(-30 -42 -186)" fill="#ffffff" opacity="0.35" />

        <ellipse cx="-47" cy="-122" rx="17" ry="12" fill={PINK} opacity="0.75" />
        <ellipse cx="47" cy="-122" rx="17" ry="12" fill={PINK} opacity="0.75" />
        <ellipse cx="0" cy="-122" rx="23" ry="18" fill={t.pale} />
        {[-26, 26].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="-142" rx="6.5" ry="8" fill={EYE} />
            <circle cx={x - 1.8} cy="-145" r="2.2" fill="#ffffff" />
          </g>
        ))}
        <path d="M-6 -131Q0 -135 6 -131Q5 -126 0 -124Q-5 -126 -6 -131Z" fill={EYE} />
        <path d="M0 -124V-120M0 -120Q-2 -115 -7 -116M0 -120Q2 -115 7 -116" stroke={EYE} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
}

export default Teddy;
