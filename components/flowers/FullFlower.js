import Rose, { RoseDefs } from "@/components/flowers/Rose";
import Tulip, { TulipDefs } from "@/components/flowers/Tulip";
import Sunflower, { SunflowerDefs } from "@/components/flowers/Sunflower";
import Daisy, { DaisyDefs } from "@/components/flowers/Daisy";
import RoseLeaf from "@/components/flowers/RoseLeaf";
import TulipLeaf from "@/components/flowers/TulipLeaf";
import SunflowerLeaf from "@/components/flowers/SunflowerLeaf";
import DaisyLeaf from "@/components/flowers/DaisyLeaf";
import { Stem, stemCurve, leafTransform, rng } from "@/components/flowers/Stem";

// One flower = head + its own stem + its own leaves (Phase 7.1). Follows the "Stem rules" in PLAN.md.
// Everything is in the PARENT's coordinates: head = head center, gather = where the stem ends (the bunch's gathering point).
// parts: "all" | "stem" (stem + leaves only) | "head" (head only), so a bouquet can draw every stem first, then every head.
//
// off = distance from head center to the stem attach point (local units), leafH = natural leaf height,
// frac = leaf length as a share of the stem length, leaves = where on the stem (t: 0 = head, 1 = cut end) each leaf sits.

const TYPES = {
  rose: {
    C: Rose, Defs: RoseDefs, scale: 0.95, off: 52, stem: "#3a9a3c", sw: 4.4,
    Leaf: RoseLeaf, leafH: 140, frac: 0.2, leaves: [{ t: 0.58 }, { t: 0.8 }],
  },
  tulip: {
    C: Tulip, Defs: TulipDefs, scale: 1.1, off: 48, stem: "#4aa443", sw: 4.2,
    Leaf: TulipLeaf, leafH: 110, frac: 0.62, leaves: [{ t: 0.66, pair: true }],
  },
  sunflower: {
    C: Sunflower, Defs: SunflowerDefs, scale: 1.55, off: 17, stem: "#4a8f34", sw: 5.4,
    Leaf: SunflowerLeaf, leafH: 110, frac: 0.24, leaves: [{ t: 0.58 }, { t: 0.8 }],
  },
  daisy: {
    C: Daisy, Defs: DaisyDefs, scale: 1.1, off: 12, stem: "#5aa24b", sw: 3.4,
    Leaf: DaisyLeaf, leafH: 72, frac: 0.24, leaves: [{ t: 0.55 }, { t: 0.8 }],
  },
};
export const FULL_FLOWER_TYPES = Object.keys(TYPES);

const HEAD_BASE = 0.62; // same head size the Bouquet preview in /lab uses

export default function FullFlower({
  type = "rose",
  color = "#e11d48",
  id = "ff",
  head = [150, 100],
  gather = [150, 340],
  tilt = 0,
  size = 1,
  seed = 1,
  view = "front",
  variant,
  parts = "all",
}) {
  const T = TYPES[type] || TYPES.rose;
  const hs = T.scale * HEAD_BASE * size;
  const a = (tilt * Math.PI) / 180;
  const from = [head[0] - Math.sin(a) * T.off * hs * 0.85, head[1] + Math.cos(a) * T.off * hs * 0.85];
  const curve = stemCurve({ from, to: gather, tilt, seed, variant });
  const r = rng(seed * 4241 + type.length * 31);
  const firstSide = r() < 0.5 ? -1 : 1;
  const Head = T.C;
  const Leaf = T.Leaf;

  const stemPart = (
    <g key="stem">
      {T.leaves.map((lf, i) => {
        const side = i % 2 === 0 ? firstSide : -firstSide;
        const ang = lf.pair ? 0 : 38 + r() * 26;
        const k = ((T.frac * curve.length) / T.leafH) * (0.9 + r() * 0.2);
        const props = lf.pair ? { pair: true, flip: side > 0 } : { flip: side > 0 };
        return (
          <g key={i} transform={leafTransform(curve, lf.t, lf.pair ? 0 : side, ang, k)}>
            <Leaf {...props} />
          </g>
        );
      })}
      <Stem curve={curve} width={T.sw * size} color={T.stem} nodes={type === "tulip" ? [0.3, 0.58] : [0.3, 0.62]} />
    </g>
  );

  const headPart = (
    <g key="head" transform={`translate(${head[0]} ${head[1]}) rotate(${tilt}) scale(${hs})`}>
      <defs>
        <T.Defs id={id} color={color} />
      </defs>
      <Head id={id} color={color} view={view} />
    </g>
  );

  if (parts === "stem") return stemPart;
  if (parts === "head") return headPart;
  return (
    <g>
      {stemPart}
      {headPart}
    </g>
  );
}
