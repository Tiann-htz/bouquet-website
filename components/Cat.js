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

const PINK = "#f6a3a0";
const EYE = "#5a2a1e";
const HEART = "M0 18C-30 -2 -28 -28 -12 -28C-5 -28 0 -22 0 -18C0 -22 5 -28 12 -28C28 -28 30 -2 0 18Z";

function Ear({ s, t, sw }) {
  return (
    <g transform={`scale(${s} 1)`}>
      <path d="M-80 -138C-86 -168 -82 -194 -73 -205C-66 -209 -52 -196 -30 -176Z" fill={t.base} {...sw} />
      <path d="M-72 -150C-75 -170 -72 -188 -69 -196C-62 -194 -52 -184 -41 -172Z" fill={PINK} opacity="0.8" />
      <path d="M-65 -166L-59 -160M-67 -156L-59 -152" stroke={t.rim} strokeWidth="1" strokeLinecap="round" opacity="0.5" fill="none" />
    </g>
  );
}

function BackFoot({ s, t, sw }) {
  return <ellipse cx={s * 44} cy="-8" rx="19" ry="11" fill={t.cream} {...sw} />;
}

function Arm({ t, sw }) {
  return (
    <g>
      <ellipse cx="0" cy="22" rx="11" ry="24" fill={t.base} {...sw} />
      <path d="M-6 14L3 14M-6 24L3 24" stroke={t.stripe} strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="0" cy="46" rx="13" ry="12" fill={t.cream} {...sw} />
    </g>
  );
}

export function Cat({ color = "#fbb36b", heart = true, wave = false, armAngle = -115, tilt = 0, tail = 0, id = "cat" }) {
  const t = {
    base: color,
    light: mix(color, "#ffffff", 0.5),
    stripe: mix(color, "#7a3b10", 0.28),
    cream: mix(color, "#fff6ea", 0.86),
    rim: mix(color, "#3b1a10", 0.68),
  };
  const sw = { stroke: t.rim, strokeWidth: 2.4, strokeLinejoin: "round", strokeLinecap: "round" };
  const tailPath = "M-40 -18C-74 -14 -92 -34 -82 -62";
  return (
    <g>
      <g transform={`rotate(${tail} -40 -18)`}>
        <path d={tailPath} fill="none" stroke={t.rim} strokeWidth="25" strokeLinecap="round" />
        <path d={tailPath} fill="none" stroke={t.base} strokeWidth="20" strokeLinecap="round" />
        <path d={tailPath} fill="none" stroke={t.stripe} strokeWidth="20" strokeDasharray="5 13" strokeDashoffset="-8" />
      </g>

      <path d="M-48 -80C-62 -62 -64 -22 -50 -6C-30 3 30 3 50 -6C64 -22 62 -62 48 -80Z" fill={t.base} {...sw} />
      <path d="M48 -80C62 -62 64 -22 50 -6C30 3 10 3 0 3C30 -6 46 -40 48 -80Z" fill={t.rim} opacity="0.1" />
      <ellipse cx="0" cy="-40" rx="21" ry="30" fill={t.cream} />
      <path d="M-57 -52Q-48 -50 -43 -57M-59 -34Q-50 -32 -45 -38M57 -52Q48 -50 43 -57M59 -34Q50 -32 45 -38" stroke={t.stripe} strokeWidth="4.5" strokeLinecap="round" fill="none" />

      <BackFoot s={-1} t={t} sw={sw} />
      <BackFoot s={1} t={t} sw={sw} />

      {heart && (
        <g>
          <g transform="translate(0 -38) scale(1)">
            <path d={HEART} fill="#f58a86" stroke="#a83a40" strokeWidth="2.2" strokeLinejoin="round" />
            <path d={HEART} fill="#ffffff" opacity="0.35" transform="translate(-5 -6) scale(0.45)" />
          </g>
          <g transform="translate(-42 -72) rotate(-16)"><Arm t={t} sw={sw} /></g>
          <g transform="translate(42 -72) rotate(16)"><Arm t={t} sw={sw} /></g>
        </g>
      )}

      {wave && (
        <g>
          <g transform="translate(-40 -72) rotate(-6)"><Arm t={t} sw={sw} /></g>
          <g transform={`translate(46 -76) rotate(${armAngle})`}><Arm t={t} sw={sw} /></g>
        </g>
      )}

      <g transform={`translate(0 -14) rotate(${tilt} 0 -60)`}>
        <Ear s={1} t={t} sw={sw} />
        <Ear s={-1} t={t} sw={sw} />
        <path d="M-80 -118C-80 -170 -40 -182 0 -182C40 -182 80 -170 80 -118C80 -80 44 -60 0 -60C-44 -60 -80 -80 -80 -118Z" fill={t.base} {...sw} />
        <path d="M80 -118C80 -170 40 -182 0 -182C48 -170 62 -120 40 -76C28 -64 14 -61 0 -60C44 -60 80 -80 80 -118Z" fill={t.rim} opacity="0.1" />
        <ellipse cx="0" cy="-86" rx="50" ry="26" fill={t.cream} />
        <path d="M0 -179V-156M-22 -177Q-25 -165 -22 -154M22 -177Q25 -165 22 -154" stroke={t.stripe} strokeWidth="6.5" strokeLinecap="round" fill="none" opacity="0.9" />
        <path d="M-78 -122L-62 -123M-77 -110L-62 -112M78 -122L62 -123M77 -110L62 -112" stroke={t.stripe} strokeWidth="4" strokeLinecap="round" fill="none" />
        <ellipse cx="-46" cy="-160" rx="17" ry="7" transform="rotate(-28 -46 -160)" fill="#ffffff" opacity="0.38" />

        <ellipse cx="-52" cy="-98" rx="14" ry="9" fill={PINK} opacity="0.7" />
        <ellipse cx="52" cy="-98" rx="14" ry="9" fill={PINK} opacity="0.7" />
        {[-34, 34].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="-122" rx="11" ry="13" fill={EYE} />
            <circle cx={x - 3.5} cy="-127" r="4" fill="#ffffff" />
            <circle cx={x + 3.5} cy="-116" r="1.8" fill="#ffffff" opacity="0.9" />
          </g>
        ))}
        <path d="M-5 -107Q0 -110 5 -107Q4 -102 0 -100Q-4 -102 -5 -107Z" fill={PINK} stroke={t.rim} strokeWidth="1" strokeLinejoin="round" />
        <path d="M0 -100V-97M0 -97Q-3 -93 -9 -95M0 -97Q3 -93 9 -95" stroke={t.rim} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <ellipse cx="0" cy="-90" rx="6" ry="5" fill="#ee7a78" stroke={t.rim} strokeWidth="1.3" />
        <path d="M-84 -112L-112 -116M-84 -102L-110 -98M84 -112L112 -116M84 -102L110 -98" stroke={t.rim} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
}

export default Cat;
