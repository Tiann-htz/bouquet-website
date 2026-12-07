import { shade } from "@/lib/color";

// "Twisted satin bow" ribbon, traced from ribbonsforsvg/Watercolor Ribbon Bow Parts Diagram.png (big bow, front view).
// Two wide flat loops whose darker inside (back side) shows along the bottom, a wrapped knot, and two wide
// tails that sweep out and TWIST: the front shows light, the back side shows dark where the ribbon flips,
// both ending in V-notched (swallowtail) cuts. Shapes are written in the reference picture's own pixel space
// (knot at 475,128) and ONE transform puts the knot on the bow centre (0,0). The caller moves (0,0) to the
// neck (150,318). Colors come from the ribbon color only (shade), so every color in RIBBONS works.
// Shading is built so it also reads on WHITE: real dark folds (black overlays), not only lighter/darker tints.
const T = "scale(0.1) translate(-475 -128)";

const LEFT_LOOP = "M105 70 C165 25 320 30 430 92 L440 150 C390 205 190 235 112 195 C98 160 98 110 105 70 Z";
const RIGHT_LOOP = "M510 95 C600 35 740 25 845 48 C858 90 858 160 838 205 C750 232 600 190 505 148 Z";
const LEFT_TAIL_FRONT =
  "M436 160 C340 215 215 290 150 395 C100 475 80 550 105 615 L170 595 C135 530 160 450 215 385 C290 300 385 230 462 180 Z";
const RIGHT_TAIL_FRONT =
  "M505 165 C600 220 700 300 770 400 C810 460 815 520 790 580 L700 560 C735 500 720 440 680 390 C620 320 550 250 485 190 Z";

function Piece({ d, fill, edge, ew = 3 }) {
  return <path d={d} fill={fill} stroke={edge} strokeWidth={ew} strokeLinejoin="round" strokeLinecap="round" />;
}

export function TwistBow({ uid, ribbon }) {
  const id = `${uid}-tw`;
  const edge = shade(ribbon, -0.55);
  const dark = shade(ribbon, -0.4);
  const back = shade(ribbon, -0.25);
  const light = shade(ribbon, 0.4);

  return (
    <g transform={T}>
      <defs>
        {/* front side: bright band in the middle, clearly darker edges */}
        <linearGradient id={`${id}-fl`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(ribbon, -0.2)} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={shade(ribbon, -0.26)} />
        </linearGradient>
        <linearGradient id={`${id}-fr`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(ribbon, -0.2)} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={shade(ribbon, -0.26)} />
        </linearGradient>
        <linearGradient id={`${id}-lp`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(ribbon, -0.18)} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={shade(ribbon, -0.22)} />
        </linearGradient>
        <linearGradient id={`${id}-bk`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={back} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        {/* fold shadow: the loops get darker toward the knot (left loop: right side, right loop: left side) */}
        <linearGradient id={`${id}-shl`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000000" stopOpacity="0.14" />
          <stop offset="0.45" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id={`${id}-shr`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#000000" stopOpacity="0.14" />
          <stop offset="0.45" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.42" />
        </linearGradient>
        {/* soft satin sheen */}
        <linearGradient id={`${id}-sh`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ---- LEFT TAIL: front, then the twisted back side near the end */}
      <Piece edge={edge} fill={`url(#${id}-fl)`} d={LEFT_TAIL_FRONT} />
      <path d="M400 190 C320 240 235 300 180 390 C165 420 155 450 150 480 C170 440 215 360 290 300 C340 262 390 225 430 195 Z" fill="#ffffff" opacity="0.5" />
      {/* dark edge on the inner side + a soft fold line */}
      <path d="M462 180 C385 230 290 300 215 385 C160 450 135 530 170 595 L158 600 C122 530 140 450 196 380 C270 295 370 222 450 172 Z" fill="#000000" opacity="0.22" />
      <Piece edge={edge} fill={`url(#${id}-bk)`} d="M105 615 C125 655 200 675 282 688 L255 640 L240 572 C215 590 190 598 170 595 Z" />

      {/* ---- RIGHT TAIL: front, then the twisted back side, ending in a V cut */}
      <Piece edge={edge} fill={`url(#${id}-fr)`} d={RIGHT_TAIL_FRONT} />
      <path d="M520 190 C610 250 690 320 735 400 C760 440 765 480 755 520 C745 470 715 420 670 372 C620 318 565 260 515 205 Z" fill="#ffffff" opacity="0.5" />
      <path d="M485 190 C550 250 620 320 680 390 C720 440 735 500 700 560 L712 566 C752 500 736 436 692 382 C632 312 560 242 497 182 Z" fill="#000000" opacity="0.22" />
      <Piece
        edge={edge}
        fill={`url(#${id}-bk)`}
        d="M790 580 C770 640 720 690 690 740 C675 800 710 855 760 895 L828 925 L792 860 L840 808 C795 790 745 760 722 700 C720 660 745 625 760 590 Z"
      />

      {/* ---- LEFT LOOP: front face on top, the dark inside (back side) along the bottom */}
      <Piece edge={edge} fill={`url(#${id}-lp)`} d={LEFT_LOOP} />
      <path d={LEFT_LOOP} fill={`url(#${id}-shl)`} />
      <path d="M108 172 C200 195 390 170 438 130 L440 152 C390 207 190 237 112 197 Z" fill={dark} opacity="0.9" />
      <path d="M150 62 C260 50 360 80 424 120 C350 98 250 82 155 92 Z" fill={`url(#${id}-sh)`} />
      <path d="M130 120 C230 130 340 120 420 112" fill="none" stroke="#000000" strokeWidth="3" opacity="0.14" strokeLinecap="round" />

      {/* ---- RIGHT LOOP */}
      <Piece edge={edge} fill={`url(#${id}-lp)`} d={RIGHT_LOOP} />
      <path d={RIGHT_LOOP} fill={`url(#${id}-shr)`} />
      <path d="M505 138 C600 185 750 225 838 195 L836 212 C740 245 600 205 505 160 Z" fill={dark} opacity="0.9" />
      <path d="M540 88 C640 48 740 40 820 52 C740 66 640 90 548 130 Z" fill={`url(#${id}-sh)`} />
      <path d="M530 116 C640 118 750 112 835 100" fill="none" stroke="#000000" strokeWidth="3" opacity="0.14" strokeLinecap="round" />

      {/* ---- KNOT: bigger wrapped band with a soft shadow under it */}
      <Piece
        edge={edge}
        ew={3.5}
        fill={`url(#${id}-lp)`}
        d="M425 95 C445 78 505 78 528 98 C536 130 530 160 510 175 C485 188 445 182 430 162 C420 140 420 115 425 95 Z"
      />
      <path d="M430 150 C450 170 490 178 515 165 C520 150 524 138 526 128 C500 150 460 155 430 140 Z" fill="#000000" opacity="0.25" />
      <g fill="none" strokeLinecap="round">
        <path d="M432 104 L508 168 M450 86 L528 142 M432 156 L502 92" stroke={dark} strokeWidth="6" opacity="0.65" />
        <path d="M444 122 L500 165" stroke="#ffffff" strokeWidth="5" opacity="0.7" />
        <path d="M452 92 L512 100" stroke="#ffffff" strokeWidth="4" opacity="0.5" />
      </g>
    </g>
  );
}
