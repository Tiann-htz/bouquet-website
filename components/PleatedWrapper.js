import { shade } from "@/lib/color";

// "Pleated skirt" wrapper, traced from the peach sheet (wrappers/Pastel Bouquet Wrapper Assembly Sheet.png).
// Colours follow the same recipe as Layered folds and Twisted tail: everything comes from
// shade(w.color, ...), outlines use w.edge, the lining/cuff is shade(w.color, 0.6).
// Shapes are written in the reference picture's own pixel space (1536 x 1024, "Empty Wrapper" on the
// left) and scaled into the 300x400 bouquet canvas by ONE transform. The gathered neck, where every
// pleat converges, is at (454,635) in the picture and lands on (150,318).
//   back  : one big tall peach sheet with a wavy top, two thinner sheets peeking out on each side
//   front : lighter cuff folded over the neck (zigzag crown, V point), two peach flaps sweeping to the
//           neck, and a wide flared pleated skirt below the neck, all pleats meeting at one point
// The ribbon is NOT part of this file (see Bow in Wrapper.js).
const T = "translate(150 318) scale(0.255) translate(-454 -635)";

function Grads() {
  return (
    <defs>
      <linearGradient id="plt-streak" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000000" stopOpacity="0.1" />
        <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.2" />
        <stop offset="0.7" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.14" />
      </linearGradient>
      <linearGradient id="plt-down" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
        <stop offset="0.6" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id="plt-up" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000000" stopOpacity="0.34" />
        <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
      </linearGradient>
    </defs>
  );
}

// One sheet of paper: edge-coloured outline, softly rounded corners, light shading.
function Sheet({ d, fill, edge, mode = "down", streak = true, r = 8, ew = 3 }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={d} fill={edge} stroke={edge} strokeWidth={r + ew * 2} />
      <path d={d} fill={fill} stroke={fill} strokeWidth={r} />
      {streak && <path d={d} fill="url(#plt-streak)" />}
      {mode !== "none" && <path d={d} fill={`url(#plt-${mode})`} />}
    </g>
  );
}

export function PleatedBack({ w }) {
  const c = w.color;
  const e = w.edge;
  const crease = shade(c, -0.4);
  return (
    <g transform={T} strokeLinejoin="round" strokeLinecap="round">
      <Grads />
      {/* far sheets peeking out left and right */}
      <Sheet d="M20 294 Q35 275 46 246 Q58 245 64 241 Q78 240 86 239 Q90 232 90 224 L150 335 L120 410 L31 456Z" fill={shade(c, 0.1)} edge={e} />
      <Sheet d="M62 167 Q78 158 81 153 L86 136 L178 355 L130 330Z" fill={shade(c, -0.04)} edge={e} />
      <Sheet d="M713 211 Q730 222 744 232 Q756 245 766 250 Q780 256 792 263 L780 296 L669 481 L650 330Z" fill={shade(c, -0.08)} edge={e} />
      <Sheet d="M674 112 L687 132 Q710 140 733 151 L653 316 L620 300Z" fill={shade(c, 0.06)} edge={e} />

      {/* big back sheet with the wavy top */}
      <Sheet
        d="M93 133 Q110 112 134 105 Q155 100 174 95 Q195 85 209 75 Q245 90 270 85 Q290 78 309 77 Q345 72 380 75 Q405 68 422 51 Q440 62 450 57 Q470 50 485 53 Q515 58 546 79 Q580 95 599 88 Q630 80 652 79 Q668 78 676 95 L599 351 L538 481 L450 540 L406 481 L178 355Z"
        fill={shade(c, 0.02)}
        edge={e}
        mode="none"
      />
      {/* inside of the cone, a bit darker toward the neck */}
      <path d="M178 355 Q300 335 599 351 L538 481 L450 540 L406 481Z" fill={shade(c, -0.14)} />
      <path d="M178 355 Q300 335 599 351 L538 481 L450 540 L406 481Z" fill="url(#plt-down)" />
      <g stroke={crease} strokeWidth="4" fill="none" opacity="0.2">
        <path d="M209 85 Q250 230 300 400" />
        <path d="M380 80 Q400 230 420 440" />
        <path d="M546 85 Q530 230 500 440" />
        <path d="M652 85 Q620 220 590 350" />
        <path d="M134 110 Q160 220 190 350" />
      </g>
    </g>
  );
}

export function PleatedFront({ w }) {
  const c = w.color;
  const e = w.edge;
  const dark = shade(c, -0.5);
  const lining = shade(c, 0.6);
  return (
    <g transform={T} strokeLinejoin="round" strokeLinecap="round">
      <Grads />

      {/* ---- TAIL: wide flared pleated skirt. The pleats start from a short neck band (x 426..482), not one point */}
      <Sheet d="M426 640 Q340 690 283 766 Q250 820 223 877 Q250 910 285 930 L434 640Z" fill={shade(c, 0.1)} edge={e} r={6} mode="up" />
      <Sheet d="M482 640 Q540 690 595 736 Q650 790 677 843 L634 905 L474 640Z" fill={shade(c, 0.06)} edge={e} r={6} mode="up" />
      <Sheet d="M434 640 L285 930 Q320 948 358 950 L442 640Z" fill={shade(c, -0.12)} edge={e} r={6} mode="up" />
      <Sheet d="M442 640 L358 950 Q400 956 440 952 L450 640Z" fill={shade(c, 0.02)} edge={e} r={6} mode="up" />
      <Sheet d="M450 640 L440 952 Q480 954 520 946 L458 640Z" fill={shade(c, -0.18)} edge={e} r={6} mode="up" />
      <Sheet d="M458 640 L520 946 Q550 944 577 934 L466 640Z" fill={shade(c, -0.04)} edge={e} r={6} mode="up" />
      <Sheet d="M466 640 L577 934 Q608 924 634 905 L474 640Z" fill={shade(c, -0.2)} edge={e} r={6} mode="up" />
      <g stroke={dark} strokeWidth="4" fill="none" opacity="0.32">
        <path d="M434 642 L285 928" />
        <path d="M442 642 L358 948" />
        <path d="M450 642 L440 950" />
        <path d="M458 642 L520 944" />
        <path d="M466 642 L577 932" />
        <path d="M474 642 L634 903" />
      </g>
      {/* neck band: the paper gathered, a little wider than before */}
      <Sheet d="M424 622 Q454 640 484 622 L482 664 L426 664Z" fill={shade(c, -0.1)} edge={e} r={6} mode="none" streak={false} />

      {/* ---- CUFF: lighter lining folded over, zigzag crown, V point down to the neck */}
      <Sheet
        d="M88 335 Q130 340 178 355 Q205 362 226 399 Q250 412 274 414 Q305 417 327 409 L406 481 L450 512 L498 473 L535 505 L568 515 L668 465 L669 481 Q640 540 600 575 L511 609 L484 636 L424 636 L353 617 Q280 595 239 565 Q180 520 143 455 Q110 400 88 335Z"
        fill={lining}
        edge={e}
        r={8}
      />
      <Sheet d="M595 355 Q620 340 634 333 Q690 335 722 330 L704 373 Q690 410 668 465 L568 515 L535 505 L529 481 Q560 420 595 355Z" fill={shade(c, 0.5)} edge={e} r={8} />
      <g stroke={shade(c, -0.3)} strokeWidth="4" fill="none" opacity="0.28">
        <path d="M454 632 L336 442" />
        <path d="M454 632 L406 481" />
        <path d="M454 632 L498 473" />
        <path d="M454 632 L568 515" />
        <path d="M454 632 L660 397" />
      </g>

      {/* ---- FRONT FLAPS: peach paper swooping in from both sides down to the neck */}
      <Sheet d="M31 456 Q40 420 55 408 Q62 390 73 377 L143 455 Q180 520 239 565 Q280 595 353 617 L424 638 Q400 645 330 640 Q250 620 134 534 Q70 490 31 456Z" fill={shade(c, 0.04)} edge={e} />
      <Sheet d="M780 296 Q740 370 713 420 L669 464 Q650 530 625 569 Q600 595 581 609 L484 638 L511 609 Q560 590 600 575 Q640 540 668 465 Q700 400 722 330 Q750 310 780 296Z" fill={shade(c, -0.06)} edge={e} />
      <g stroke={dark} strokeWidth="4" fill="none" opacity="0.28">
        <path d="M60 470 Q200 560 330 635" />
        <path d="M700 420 Q640 520 520 625" />
      </g>

      {/* gathered point where everything meets */}
      <ellipse cx="454" cy="636" rx="36" ry="14" fill={dark} opacity="0.3" />
    </g>
  );
}
