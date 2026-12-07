import { shade } from "@/lib/color";

// "Slim satin" ribbon, traced from ribbonsforsvg/Silver Satin Bow Parts Diagram.png (big bow, front view).
// Thin flat satin: two open loops (hole in the middle), a small flat knot, and long tails (longer than the
// bow is wide). Shapes are written in the reference picture's own pixel space (knot at 490,162) and ONE
// transform puts the knot on the bow centre (0,0). The caller moves (0,0) to the neck (150,318).
// Colors come from the ribbon color only (shade), so every color in RIBBONS works.
const T = "scale(0.1) translate(-490 -162)";

// Loop outlines: outer edge + the hole (drawn with evenodd so the hole stays open)
const LEFT_OUTER = "M470 150 C420 90 300 40 190 38 C150 38 128 62 135 100 C142 135 200 170 280 190 C360 205 430 185 472 172 Z";
const LEFT_HOLE = "M455 160 C410 120 300 80 200 72 C170 70 160 85 168 105 C178 132 230 158 290 168 C360 180 420 172 455 160 Z";
const RIGHT_OUTER = "M512 150 C560 128 640 115 700 130 C745 145 755 200 748 235 C740 262 700 268 650 252 C590 232 540 198 512 178 Z";
const RIGHT_HOLE = "M530 160 C570 148 630 138 680 150 C712 160 722 195 712 222 C700 240 670 236 640 224 C600 208 560 186 530 170 Z";

function Piece({ d, fill, edge, ew = 2.5, rule }) {
  return <path d={d} fill={fill} fillRule={rule} stroke={edge} strokeWidth={ew} strokeLinejoin="round" strokeLinecap="round" />;
}

export function SlimBow({ uid, ribbon }) {
  const id = `${uid}-sl`;
  const edge = shade(ribbon, -0.5);
  const dark = shade(ribbon, -0.38);
  const light = shade(ribbon, 0.4);

  return (
    <g transform={T}>
      <defs>
        {/* satin: dark edges, bright band in the middle */}
        <linearGradient id={`${id}-tail`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={shade(ribbon, -0.15)} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={shade(ribbon, -0.25)} />
        </linearGradient>
        <linearGradient id={`${id}-loop`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(ribbon, 0.1)} />
          <stop offset="0.45" stopColor={light} />
          <stop offset="1" stopColor={shade(ribbon, -0.2)} />
        </linearGradient>
        <linearGradient id={`${id}-knot`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(ribbon, 0.35)} />
          <stop offset="1" stopColor={shade(ribbon, -0.25)} />
        </linearGradient>
      </defs>

      {/* ---- TAILS (behind the loops and the knot) */}
      {/* short tail (tapers to a point), the one behind */}
      <Piece
        edge={edge}
        fill={`url(#${id}-tail)`}
        d="M470 176 C430 300 330 470 245 640 L234 664 C270 610 330 500 390 390 C430 310 460 250 488 184 Z"
      />
      {/* long left tail, sweeping out to the lower left */}
      <Piece
        edge={edge}
        fill={`url(#${id}-tail)`}
        d="M488 184 C460 310 400 440 335 545 C290 615 215 705 78 850 L128 850 C235 760 300 690 350 610 C420 495 480 350 515 195 Z"
      />
      <path d="M498 200 C470 320 415 440 350 545 C300 620 240 700 150 800 L158 790 C240 700 310 620 365 535 C435 420 490 310 512 205 Z" fill="#ffffff" opacity="0.28" />
      {/* long right tail with a twist near the bottom (back side shows darker) */}
      <Piece
        edge={edge}
        fill={`url(#${id}-tail)`}
        d="M515 190 C545 300 585 430 620 560 C645 650 650 705 620 790 C595 860 560 910 528 952 L585 905 C640 850 685 750 678 665 C668 560 625 440 580 320 C555 255 535 215 540 192 Z"
      />
      <path d="M552 215 C580 320 620 440 652 560 C670 640 672 690 655 740 L664 745 C684 690 682 640 666 560 C636 440 596 320 566 215 Z" fill="#ffffff" opacity="0.28" />
      <path d="M620 700 C640 760 600 850 528 952 L585 905 C640 850 672 770 664 700 Z" fill={dark} opacity="0.4" />

      {/* ---- LEFT LOOP */}
      <Piece edge={edge} rule="evenodd" fill={`url(#${id}-loop)`} d={`${LEFT_OUTER} ${LEFT_HOLE}`} />
      {/* left end where the ribbon turns: back side shows darker */}
      <path d="M135 100 C142 135 200 170 280 190 L290 168 C230 158 178 132 168 105 C165 90 175 76 200 72 L190 38 C150 38 128 62 135 100 Z" fill={dark} opacity="0.35" />
      <path d="M440 122 C380 85 290 55 210 52 L204 62 C290 66 380 98 438 136 Z" fill="#ffffff" opacity="0.35" />
      <path d="M205 140 C255 172 345 194 450 176 L452 169 C345 183 255 161 210 130 Z" fill="#ffffff" opacity="0.22" />

      {/* ---- RIGHT LOOP */}
      <Piece edge={edge} rule="evenodd" fill={`url(#${id}-loop)`} d={`${RIGHT_OUTER} ${RIGHT_HOLE}`} />
      <path d="M530 152 C590 130 650 122 700 135 L704 143 C650 134 592 142 534 164 Z" fill="#ffffff" opacity="0.35" />
      <path d="M740 190 C750 215 740 250 700 262 C720 240 726 215 722 195 Z" fill={dark} opacity="0.3" />

      {/* ---- KNOT (a small flat band) */}
      <Piece edge={edge} ew={2.2} fill={`url(#${id}-knot)`} d="M468 150 C478 142 506 142 516 150 L518 178 C506 186 478 186 466 178 Z" />
      <path d="M472 156 C486 152 500 152 512 156" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}
