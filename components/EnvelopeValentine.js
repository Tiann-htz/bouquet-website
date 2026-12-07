const PALE = "#fbb6c8";
const PALE_L = "#fdd0dc";
const MID = "#f27590";
const RED = "#dd4a67";
const DOT = "#fbc3d1";
const HEART = "M0 12C-18 -2 -16 -16 -7 -16C-3 -16 0 -13 0 -10C0 -13 3 -16 7 -16C16 -16 18 -2 0 12Z";

function Heart({ x, y, r, s, t }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {t === "p" && (
        <>
          <path d={HEART} fill={PALE} />
          <path d={HEART} fill={PALE_L} transform="translate(-1 -1.5) scale(0.7)" />
        </>
      )}
      {t === "m" && (
        <>
          <path d={HEART} fill={MID} />
          <path d={HEART} fill={PALE} opacity="0.5" transform="translate(-1 -1.5) scale(0.6)" />
        </>
      )}
      {t === "b" && (
        <>
          <path d={HEART} fill={RED} />
          {[[-6, -6], [5, -7], [-1, 1], [-8, 2], [5, 3]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="1.9" fill={DOT} />
          ))}
        </>
      )}
      {t === "c" && (
        <>
          <path d={HEART} fill="#fffafa" stroke={MID} strokeWidth="2.4" strokeDasharray="0.1 3.2" strokeLinecap="round" />
          <path d={HEART} fill={RED} transform="scale(0.62) translate(0 1)" />
        </>
      )}
      {t === "o" && (
        <>
          <path d={HEART} fill="none" stroke={PALE} strokeWidth="2.6" />
          <path d={HEART} fill="none" stroke={MID} strokeWidth="1.6" strokeDasharray="0.1 3.2" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

const HEARTS = [
  [-112, -70, -12, 1.6, "p"], [-30, -84, 8, 1.8, "b"], [50, -76, 0, 1.5, "o"], [118, -80, 10, 1.8, "c"],
  [-128, -18, -8, 1.5, "b"], [-40, -14, 10, 1.6, "c"], [46, -24, -6, 2.4, "p"], [122, -12, 12, 1.6, "o"],
  [-90, 50, 6, 2.4, "p"], [-8, 52, -10, 1.6, "o"], [68, 46, 8, 1.6, "c"], [128, 62, -12, 1.5, "b"],
  [-120, 100, 0, 1.5, "c"], [-40, 92, -8, 2.2, "b"], [34, 100, 0, 1.8, "m"], [100, 98, 6, 1.7, "o"],
];

export function ValentinePattern() {
  return (
    <g>
      {HEARTS.map(([x, y, r, s, t], i) => (
        <Heart key={i} x={x} y={y} r={r} s={s} t={t} />
      ))}
    </g>
  );
}

export default ValentinePattern;
