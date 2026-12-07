const PINK = "#f8b9c6";
const PINK_L = "#fbd3da";
const SAGE = "#b5c99a";
const SAGE_D = "#93a97a";

const At = ({ x, y, r = 0, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{children}</g>
);

function Flower({ x, y, R, rot = 0, center = "#f6c27b" }) {
  return (
    <At x={x} y={y} r={rot}>
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <circle cy={-R * 0.55} r={R * 0.5} fill={PINK} />
          <circle cx={-R * 0.1} cy={-R * 0.65} r={R * 0.28} fill={PINK_L} opacity="0.7" />
        </g>
      ))}
      <circle r={R * 0.4} fill={PINK_L} opacity="0.8" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} transform={`rotate(${a})`} cy={-R * 0.2} rx={R * 0.11} ry={R * 0.2} fill="#ffffff" />
      ))}
      <circle r={R * 0.1} fill={center} />
    </At>
  );
}

function Heart({ x, y, r = 0, s = 1 }) {
  return (
    <At x={x} y={y} r={r} s={s}>
      <path d="M0 8C-13 -2 -11 -12 -4 -11C-1 -10 0 -7 0 -5C0 -7 1 -10 4 -11C11 -12 13 -2 0 8Z" fill="none" stroke={SAGE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </At>
  );
}

function Leaf({ x, y, r = 0, s = 1 }) {
  return (
    <At x={x} y={y} r={r} s={s}>
      <path d="M0 0Q10 -12 0 -26Q-10 -12 0 0Z" fill={SAGE} />
      <path d="M0 -2L0 -20" stroke={SAGE_D} strokeWidth="0.6" strokeOpacity="0.6" fill="none" />
    </At>
  );
}

export function FloralPattern() {
  return (
    <g>
      <Flower x={-62} y={68} R={38} rot={10} center="#f6a8b4" />
      <Flower x={-114} y={6} R={26} rot={30} />
      <Flower x={96} y={82} R={26} rot={-15} center="#f6a8b4" />
      <Flower x={102} y={-50} R={36} rot={20} />
      <Flower x={136} y={34} R={18} rot={40} />

      {[[-20, 22, -10, 1], [30, 72, 15, 1.1], [66, 8, -5, 0.9], [-86, -28, 10, 0.9], [122, -26, 0, 0.8], [-8, 88, 20, 0.7]].map(([x, y, r, s], i) => (
        <Heart key={i} x={x} y={y} r={r} s={s} />
      ))}
      {[[-34, 52, 70, 1], [8, 40, -40, 0.9], [58, 38, 60, 0.9], [-98, -44, -50, 0.9], [60, 92, -70, 0.8], [-6, 6, 100, 0.8]].map(([x, y, r, s], i) => (
        <Leaf key={i} x={x} y={y} r={r} s={s} />
      ))}
    </g>
  );
}

export default FloralPattern;
