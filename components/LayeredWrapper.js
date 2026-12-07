import { shade } from "@/lib/color";

// "Layered folds" wrapper, traced from the approved reference sheet (empty wrapper, front view).
// Shapes are written in the reference picture's own pixel space (about 1100 x 1440) and scaled
// into the 300x400 bouquet canvas by T: the neck (where the ribbon sits) lands on (150,318).
//   back  : five tall paper sheets fanned behind the flowers (centre one tallest)
//   front : white lining folded over the rim, two big front flaps crossing down to the neck,
//           the narrow neck, and a short pleated tail that flares out below it
const T = "translate(150 318) scale(0.23) translate(-548 -990)";

function Grads({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-streak`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000000" stopOpacity="0.12" />
        <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.2" />
        <stop offset="0.65" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.16" />
      </linearGradient>
      <linearGradient id={`${id}-down`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.1" />
        <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.34" />
      </linearGradient>
      <linearGradient id={`${id}-up`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000000" stopOpacity="0.38" />
        <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id={`${id}-lin`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.12" />
      </linearGradient>
    </defs>
  );
}

// One sheet of paper: thin outline, softly rounded corners (round-joined strokes), light shading.
function Paper({ d, fill, edge, ids, r = 14, ew = 4.5, mode = "down", streak = true }) {
  return (
    <g strokeLinejoin="round">
      <path d={d} fill={edge} stroke={edge} strokeWidth={r + ew * 2} />
      <path d={d} fill={fill} stroke={fill} strokeWidth={r} />
      {streak && <path d={d} fill={`url(#${ids}-streak)`} />}
      {mode !== "none" && <path d={d} fill={`url(#${ids}-${mode})`} />}
    </g>
  );
}

export function LayeredBack({ w }) {
  const c = w.color;
  const e = w.edge;
  const crease = shade(c, -0.4);
  return (
    <g transform={T} strokeLinejoin="round" strokeLinecap="round">
      <Grads id="lyr" />
      {/* body behind everything, so no gaps show between the sheets and the front */}
      <Paper d="M300 640 L860 640 L760 1000 L400 1000Z" fill={shade(c, -0.28)} edge={e} ids="lyr" mode="none" streak={false} />
      {/* outer low sheets */}
      <Paper d="M42 500 L104 460 L250 700 L100 700Z" fill={shade(c, -0.2)} edge={e} ids="lyr" />
      <Paper d="M1085 522 L1005 465 L940 720 L1070 625Z" fill={shade(c, -0.3)} edge={e} ids="lyr" />
      {/* left and right fanned sheets */}
      <Paper d="M68 306 L186 244 L310 700 L229 700Z" fill={shade(c, -0.12)} edge={e} ids="lyr" />
      <Paper d="M928 280 L1052 332 L1005 468 L940 720 L780 740 L860 560Z" fill={shade(c, -0.18)} edge={e} ids="lyr" />
      {/* right sheet with the folded peak */}
      <Paper d="M585 198 L830 236 L888 204 L918 242 L896 330 L860 560 L760 760 L640 700Z" fill={shade(c, 0.02)} edge={e} ids="lyr" />
      <path d="M830 236 L888 204 L852 310Z" fill={shade(c, 0.28)} opacity="0.8" />
      {/* tall centre sheet */}
      <Paper d="M192 208 L552 108 L648 600 L560 880 L420 880 L300 660Z" fill={shade(c, -0.02)} edge={e} ids="lyr" />
      {/* soft fold lines */}
      <g stroke={crease} strokeWidth="4" fill="none" opacity="0.22">
        <path d="M330 250 Q400 430 470 720" />
        <path d="M520 140 Q570 350 610 600" />
        <path d="M300 420 Q340 600 400 840" />
        <path d="M130 330 Q190 470 250 690" />
        <path d="M888 204 Q840 400 740 700" />
        <path d="M918 242 Q870 420 790 640" />
        <path d="M960 300 Q930 450 870 600" />
      </g>
    </g>
  );
}

export function LayeredFront({ w }) {
  const c = w.color;
  const e = w.edge;
  const dark = shade(c, -0.5);
  const lining = shade(c, 0.6);
  const hi = shade(c, 0.5);
  return (
    <g transform={T} strokeLinejoin="round" strokeLinecap="round">
      <Grads id="lyf" />

      {/* ---- TAIL: short pleated fan, flares a little, pointed staggered tips at the bottom */}
      <Paper d="M395 1000 L248 1182 L310 1258 L500 1004Z" fill={shade(c, 0.06)} edge={e} ids="lyf" r={10} mode="up" />
      <Paper d="M430 1004 L306 1252 L380 1322 L540 1004Z" fill={shade(c, -0.14)} edge={e} ids="lyf" r={10} mode="up" />
      <Paper d="M500 1004 L372 1318 L470 1338 L560 1004Z" fill={shade(c, -0.02)} edge={e} ids="lyf" r={10} mode="up" />
      <Paper d="M540 1004 L470 1338 L580 1344 L600 1004Z" fill={shade(c, 0.1)} edge={e} ids="lyf" r={10} mode="up" />
      <Paper d="M570 1004 L580 1344 L660 1334 L640 1004Z" fill={shade(c, -0.16)} edge={e} ids="lyf" r={10} mode="up" />
      <Paper d="M610 1004 L655 1334 L728 1292 L690 1004Z" fill={shade(c, 0.02)} edge={e} ids="lyf" r={10} mode="up" />
      <Paper d="M650 1004 L722 1296 L862 1256 L790 1130 L700 1004Z" fill={shade(c, 0.08)} edge={e} ids="lyf" r={10} mode="up" />
      <g stroke={dark} strokeWidth="4" fill="none" opacity="0.4">
        <path d="M545 1006 L470 1336" />
        <path d="M575 1006 L580 1342" />
        <path d="M615 1006 L655 1332" />
        <path d="M655 1006 L722 1294" />
        <path d="M440 1006 L308 1250" />
      </g>

      {/* ---- NECK: where the paper is gathered, the ribbon sits here */}
      <Paper d="M395 974 L700 974 L702 1010 L395 1010Z" fill={shade(c, -0.1)} edge={e} ids="lyf" r={8} />

      {/* ---- WHITE LINING: the inside of the paper, folded over the rim */}
      <Paper d="M170 548 L228 518 L335 655 L300 695 L240 610Z" fill={lining} edge={e} ids="lyf" r={10} mode="none" streak={false} />
      <path d="M170 548 L228 518 L335 655 L300 695 L240 610Z" fill="url(#lyf-lin)" />
      <Paper d="M305 695 L420 625 L495 700 L585 800 L545 975 L440 840Z" fill={lining} edge={e} ids="lyf" r={10} mode="none" streak={false} />
      <path d="M305 695 L420 625 L495 700 L585 800 L545 975 L440 840Z" fill="url(#lyf-lin)" />
      <Paper d="M578 775 L800 625 L830 718 L748 792 L640 880 L545 975Z" fill={shade(c, 0.5)} edge={e} ids="lyf" r={10} mode="none" streak={false} />
      <path d="M578 775 L800 625 L830 718 L748 792 L640 880 L545 975Z" fill="url(#lyf-lin)" />

      {/* ---- LEFT FRONT FLAP: sweeps from the top-left tip down to the neck */}
      <Paper d="M55 555 L305 695 L440 840 L535 982 L402 980 L334 908 L212 792Z" fill={shade(c, 0.1)} edge={e} ids="lyf" r={12} />
      <g stroke={dark} strokeWidth="4" fill="none" opacity="0.26">
        <path d="M300 700 Q420 830 500 960" />
        <path d="M90 585 Q250 800 400 960" />
      </g>

      {/* ---- RIGHT FRONT FLAP: crosses over, with a small folded corner */}
      <Paper d="M1070 545 L932 642 L748 795 L545 988 L700 980 L862 886 L934 838 L938 782Z" fill={shade(c, -0.02)} edge={e} ids="lyf" r={12} />
      <Paper d="M748 795 L936 778 L926 852 L824 832Z" fill={shade(c, 0.14)} edge={e} ids="lyf" r={8} mode="none" />
      <g stroke={dark} strokeWidth="4" fill="none" opacity="0.28">
        <path d="M600 985 Q790 890 925 820" />
        <path d="M760 800 L560 975" />
      </g>
      <path d="M1066 549 L936 644 L752 797" fill="none" stroke={hi} strokeWidth="5" opacity="0.6" />

      {/* gathered point where both flaps meet the neck */}
      <path d="M490 930 Q545 1004 610 930 L610 1006 L490 1006Z" fill={dark} opacity="0.28" />
    </g>
  );
}
