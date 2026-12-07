import { shade } from "@/lib/color";
import { WRAPPERS } from "@/lib/data";
import { LayeredBack, LayeredFront } from "@/components/LayeredWrapper";
import { BoatBack, BoatFront } from "@/components/BoatWrapper";
import { ScallopBack, ScallopFront } from "@/components/ScallopWrapper";
import { PleatedBack, PleatedFront } from "@/components/PleatedWrapper";
import { SatinBow } from "@/components/SatinRibbon";
import { SlimBow } from "@/components/SlimRibbon";
import { TwineBow } from "@/components/TwineRibbon";
import { TwistBow } from "@/components/TwistRibbon";

// Wrapper = paper wrapped around the bouquet. Drawn in two parts so flowers sit between them:
//   WrapperBack  - sheets standing up behind the flowers + the inner body
//   WrapperFront - the front sheets, LOWERED so the flower heads stay visible (drawn after flowers)
// 4 styles (prop `style`), each one works with every color in WRAPPERS:
//   "layered" - traced from the reference sheet, see LayeredWrapper.js (fanned back sheets, white
//               lining, two crossing front flaps, gathered neck, short pleated tail)
//   "boat"    - traced from the cream sheet, see BoatWrapper.js (big tilted back sheet, white inner
//               sheets, wrapped flaps, boat fold over the neck, twisted tail)
//   "scallop" - see ScallopWrapper.js
//   "pleated" - see PleatedWrapper.js
// Canvas is 300x400. Stems end near (150,305); the bow (see Bow) sits at (150,318) = the waist.

export const WRAPPER_STYLES = [
  { id: "layered", label: "Layered folds" },
  { id: "boat", label: "Twisted tail" },
  { id: "scallop", label: "Scalloped fan" },
  { id: "pleated", label: "Pleated skirt" },
];

function useWrapper(id) {
  return WRAPPERS.find((x) => x.id === id) || WRAPPERS[0];
}
const styleOf = (s) => (WRAPPER_STYLES.some((x) => x.id === s) ? s : "layered");

export function WrapperDefs({ uid, wrapper }) {
  const w = useWrapper(wrapper);
  return (
    <>
      <linearGradient id={`${uid}-wf`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={shade(w.color, 0.18)} />
        <stop offset="0.5" stopColor={w.color} />
        <stop offset="1" stopColor={shade(w.color, -0.18)} />
      </linearGradient>
      <linearGradient id={`${uid}-wl`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={shade(w.color, 0.28)} />
        <stop offset="1" stopColor={shade(w.color, 0.02)} />
      </linearGradient>
      <linearGradient id={`${uid}-wr`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={shade(w.color, -0.04)} />
        <stop offset="1" stopColor={shade(w.color, -0.28)} />
      </linearGradient>
      <linearGradient id={`${uid}-wb`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={shade(w.color, 0.35)} />
        <stop offset="1" stopColor={shade(w.color, -0.05)} />
      </linearGradient>
      {/* top-to-bottom shade: light at the rim, darker toward the waist */}
      <linearGradient id={`${uid}-wd`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
        <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.28" />
      </linearGradient>
    </>
  );
}

// ---------------------------------------------------------------- back (behind the stems)
export function WrapperBack({ wrapper, style }) {
  const w = useWrapper(wrapper);
  const s = styleOf(style);
  if (s === "boat") return <BoatBack w={w} />;
  if (s === "scallop") return <ScallopBack w={w} />;
  if (s === "pleated") return <PleatedBack w={w} />;
  return <LayeredBack w={w} />;
}

// ---------------------------------------------------------------- front (lowered, over the stems)
export function WrapperFront({ wrapper, style }) {
  const w = useWrapper(wrapper);
  const s = styleOf(style);
  if (s === "boat") return <BoatFront w={w} />;
  if (s === "scallop") return <ScallopFront w={w} />;
  if (s === "pleated") return <PleatedFront w={w} />;
  return <LayeredFront w={w} />;
}

// Ribbon styles: each one lives in its own file (like the wrappers), built from ribbonsforsvg/ references.
// More styles are added one at a time, after the user approves the previous one.
export const RIBBON_STYLES = [
  { id: "satin", label: "Satin bow" },
  { id: "slim", label: "Slim long satin" },
  { id: "twine", label: "Twine bow" },
  { id: "twist", label: "Twisted satin bow" },
];

// Bow = the ribbon tied at the neck (150,318).
export function Bow({ uid, ribbon, style }) {
  const R = { slim: SlimBow, twine: TwineBow, twist: TwistBow }[style] || SatinBow;
  return (
    <g transform="translate(150 318)">
      <R uid={uid} ribbon={ribbon} />
    </g>
  );
}
