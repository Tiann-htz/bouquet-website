import { shade } from "@/lib/color";

// "Boat fold" wrapper (replaces "Lined kraft"), traced from the cream design sheet
// (reference/wrapper, "Empty Wrapper"). Coordinates are in the screenshot space of that sheet
// and mapped into the 300x400 canvas by T: the neck lands on (150,318). X is stretched a bit
// (0.55 vs 0.42) so the cone is wide enough to hold the flowers; the tail is shortened to fit y<=400.
//   back  : one big tilted sheet, a second sheet peeking out left, tall white inner sheets,
//           a tan outer sheet with a pointed corner on the right
//   front : left + right flaps wrapped into a cone, white inner sliver, boat/V fold over the neck,
//           twisted tail of 3 hanging sheets with uneven pointed ends
const T = "translate(150 318) scale(0.55 0.42) translate(-485 -395)";

function Grads({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-streak`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000000" stopOpacity="0.1" />
        <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.22" />
        <stop offset="0.7" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.16" />
      </linearGradient>
      <linearGradient id={`${id}-down`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.1" />
        <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id={`${id}-up`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000000" stopOpacity="0.3" />
        <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
      </linearGradient>
    </defs>
  );
}

// One sheet of paper: thin outline, softly rounded corners, light shading.
function Paper({ d, fill, edge, ids, r = 8, ew = 2.5, mode = "down", streak = true }) {
  return (
    <g strokeLinejoin="round">
      <path d={d} fill={edge} stroke={edge} strokeWidth={r + ew * 2} />
      <path d={d} fill={fill} stroke={fill} strokeWidth={r} />
      {streak && <path d={d} fill={`url(#${ids}-streak)`} />}
      {mode !== "none" && <path d={d} fill={`url(#${ids}-${mode})`} />}
    </g>
  );
}

export function BoatBack({ w }) {
  const c = w.color;
  const e = w.edge;
  const white = shade(c, 0.6);
  const crease = shade(c, -0.4);
  return (
    <g transform={T} strokeLinejoin="round" strokeLinecap="round">
      <Grads id="bt" />
      {/* body so no gaps show between sheets and the front */}
      <Paper d="M330 250 L650 250 L580 400 L400 400Z" fill={shade(c, -0.25)} edge={e} ids="bt" mode="none" streak={false} />
      {/* second sheet peeking out at the left/bottom */}
      <Paper d="M258 160 L296 124 L380 305 L276 246Z" fill={shade(c, -0.14)} edge={e} ids="bt" />
      {/* outer tan sheet on the right, pointed corner sticking out */}
      <Paper d="M640 150 L712 192 L650 290 L560 345 L580 230Z" fill={shade(c, -0.1)} edge={e} ids="bt" />
      {/* tall white inner sheets leaning outward (right one bigger, pointed top) */}
      <Paper d="M268 160 L296 126 L372 300 L332 305Z" fill={white} edge={e} ids="bt" mode="none" streak={false} />
      <Paper d="M610 86 L694 118 L612 292 L540 338 L566 196Z" fill={white} edge={e} ids="bt" mode="none" streak={false} />
      <path d="M610 86 L694 118 L650 210 L566 250Z" fill="#ffffff" opacity="0.35" />
      {/* the BIG tilted back sheet, top edge rises to the right */}
      <Paper d="M287 88 L580 8 L634 112 L566 330 L362 300Z" fill={shade(c, 0.04)} edge={e} ids="bt" />
      <g stroke={crease} strokeWidth="3" fill="none" opacity="0.2">
        <path d="M580 10 Q470 140 420 300" />
        <path d="M520 30 Q440 170 400 300" />
        <path d="M300 100 Q340 200 365 295" />
      </g>
    </g>
  );
}

export function BoatFront({ w }) {
  const c = w.color;
  const e = w.edge;
  const dark = shade(c, -0.45);
  const white = shade(c, 0.6);
  return (
    <g transform={T} strokeLinejoin="round" strokeLinecap="round">
      <Grads id="bf" />

      {/* ---- TAIL: three hanging sheets, uneven pointed ends, slightly twisted */}
      <Paper d="M432 405 L404 540 L424 585 L470 560 L486 410Z" fill={shade(c, -0.08)} edge={e} ids="bf" r={7} mode="up" />
      <Paper d="M456 405 L450 520 L500 580 L540 560 L520 410Z" fill={shade(c, 0.05)} edge={e} ids="bf" r={7} mode="up" />
      <Paper d="M490 405 L548 480 L586 548 L548 580 L512 556 L476 440Z" fill={shade(c, -0.16)} edge={e} ids="bf" r={7} mode="up" />
      <g stroke={dark} strokeWidth="3" fill="none" opacity="0.35">
        <path d="M470 412 L452 540" />
        <path d="M498 412 L520 540" />
        <path d="M486 420 L535 520" />
      </g>

      {/* ---- LEFT FRONT FLAP: wraps into the cone with a folded-over triangle */}
      <Paper d="M266 214 L300 252 L330 290 L392 330 L478 396 L430 400 L380 368 L300 292Z" fill={shade(c, 0.06)} edge={e} ids="bf" r={9} />
      <Paper d="M270 218 L340 285 L392 318 L336 322 L292 262Z" fill={shade(c, 0.2)} edge={e} ids="bf" r={7} mode="none" />

      {/* ---- RIGHT FRONT FLAP: wraps over with a triangle corner */}
      <Paper d="M712 192 L696 244 L640 310 L560 372 L492 398 L560 322 L630 258Z" fill={shade(c, -0.06)} edge={e} ids="bf" r={9} />
      <Paper d="M712 194 L664 252 L610 262 L650 228Z" fill={shade(c, 0.14)} edge={e} ids="bf" r={7} mode="none" />

      {/* ---- WHITE inner sliver showing above the boat fold */}
      <Paper d="M396 322 L528 320 L530 352 L440 346Z" fill={white} edge={e} ids="bf" r={6} mode="none" streak={false} />

      {/* ---- BOAT FOLD over the neck: wide V with two upward points */}
      <Paper d="M386 312 L440 348 L520 358 L566 366 L512 394 L470 412 L428 382Z" fill={shade(c, 0.1)} edge={e} ids="bf" r={8} />
      <path d="M440 350 L470 410 M520 360 L470 410" stroke={dark} strokeWidth="3" fill="none" opacity="0.3" />

      {/* gathered neck */}
      <path d="M452 396 Q484 424 518 396 L518 410 L452 410Z" fill={dark} opacity="0.3" />
    </g>
  );
}
