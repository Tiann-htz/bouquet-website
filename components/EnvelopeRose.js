import Rose from "@/components/flowers/Rose";
import Daisy, { DaisyDefs } from "@/components/flowers/Daisy";
import RoseLeaf from "@/components/flowers/RoseLeaf";
import { BabysBreathSprig } from "@/components/flowers/BabysBreath";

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
const rnd = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const At = ({ x, y, r = 0, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{children}</g>
);
const Leaf = ({ x, y, r, s = 0.2, flip }) => (
  <At x={x} y={y} r={r} s={s}><RoseLeaf flip={flip} /></At>
);

function Blossom({ x, y, r = 4 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.6} cy={Math.sin((a * Math.PI) / 180) * r * 0.6} r={r * 0.5} fill="#fffaf2" stroke="#e6d6c4" strokeWidth="0.3" />
      ))}
      <circle r={r * 0.3} fill="#f2c872" />
    </g>
  );
}

export function RosePattern({ p, seed = 1 }) {
  const j = (m, a) => (rnd(seed * 3.7 + m) - 0.5) * a;
  const c0 = mix(p.accent, "#ffffff", 0.3);
  const c1 = mix(p.accent, "#ffffff", 0.45);
  const c2 = mix(p.accent, "#ffffff", 0.6);
  const stem = { stroke: "#7f9a74", strokeWidth: 1, fill: "none", strokeLinecap: "round" };
  return (
    <g>
      <DaisyDefs id="rsd" />

      {[[-60, 99, 18, 0.2], [-102, 99, -22, 0.17], [-30, 99, 38, 0.15], [62, 99, -34, 0.14], [100, 99, -18, 0.16]].map(([x, y, r, s], i) => (
        <At key={i} x={x} y={y} r={r + j(i + 1, 8)} s={s}><BabysBreathSprig seed={seed + i} /></At>
      ))}
      {[[-70, 94, 60], [-100, 94, -60], [-45, 94, 80], [-122, 98, -80], [70, 94, -70], [20, 98, 70], [-8, 98, -70], [96, 94, 60]].map(([x, y, r], i) => (
        <Leaf key={i} x={x} y={y} r={r + j(10 + i, 10)} flip={i % 2 === 1} />
      ))}

      {[-24, 4, 34, 112].map((x, i) => (
        <Blossom key={x} x={x + j(20 + i, 4)} y={94 + j(30 + i, 3)} r={4.5} />
      ))}
      {[[-10, 90, 0.17, c1], [22, 90, 0.2, c2], [50, 92, 0.17, c0], [84, 90, 0.2, c1], [134, 92, 0.17, c2]].map(([x, y, s, c], i) => (
        <At key={i} x={x + j(40 + i, 4)} y={y} r={j(50 + i, 30)} s={s}><Rose color={c} /></At>
      ))}

      <g transform="translate(-66 58) scale(1.3) translate(86 -70)">
        <path d="M-86 70Q-84 48 -90 30" {...stem} />
        <path d="M-70 74Q-62 56 -56 42" {...stem} />
        <path d="M-60 80Q-40 66 -28 52" {...stem} />
        <path d="M-100 82Q-108 64 -110 48" {...stem} />
        <Leaf x={-92} y={40} r={-40} />
        <Leaf x={-40} y={64} r={50} />
        <Leaf x={-118} y={70} r={-75} />
        <Leaf x={-62} y={52} r={25} s={0.17} flip />
        <At x={-56} y={40} s={0.3}><Daisy id="rsd" color="#ffffff" /></At>
        <At x={-104} y={82} r={-8} s={0.32}><Rose color={c2} /></At>
        <At x={-52} y={78} r={10} s={0.36}><Rose color={c1} /></At>
        <At x={-86} y={64} r={-4} s={0.5}><Rose color={c0} /></At>
        <At x={-90} y={28} s={0.2}><Rose color={c1} /></At>
        <At x={-28} y={50} s={0.2}><Rose color={c2} /></At>
        <At x={-110} y={46} s={0.18}><Rose color={c1} /></At>
      </g>

      <g transform="translate(72 70) scale(1.2) translate(-66 -80)">
        <Leaf x={54} y={86} r={-50} />
        <At x={112} y={66} s={0.2}><Daisy id="rsd" color="#ffffff" /></At>
        <At x={98} y={88} r={-10} s={0.24}><Rose color={c2} /></At>
        <At x={66} y={80} r={6} s={0.3}><Rose color={c1} /></At>
      </g>
    </g>
  );
}

export default RosePattern;
