import { shade } from "@/lib/color";

// "Satin bow" ribbon, traced from ribbonsforsvg/Pink Ribbon Bow Assembly Diagram.png (big bow, front view).
// Shapes are written in the reference picture's own pixel space (about 1500 x 1000, knot at 455,238)
// and ONE transform puts the knot on the bow centre (0,0). The caller moves (0,0) to the neck (150,318).
//   tails : two long flaring tails with swallowtail (V) ends, drawn first (behind)
//   loops : left loop big and open, right loop a bit smaller; darker inside (back side) at the top
//   knot  : small wrapped knot on top
// Colors come from the ribbon color only (shade), so every color in RIBBONS works.
const T = "scale(0.12) translate(-455 -238)";

function Piece({ d, fill, edge, ew = 3.5, opacity = 1 }) {
  return <path d={d} fill={fill} stroke={edge} strokeWidth={ew} strokeLinejoin="round" strokeLinecap="round" opacity={opacity} />;
}

export function SatinBow({ uid, ribbon }) {
  const id = `${uid}-sb`;
  const edge = shade(ribbon, -0.5);
  const dark = shade(ribbon, -0.38);
  const light = shade(ribbon, 0.42);

  return (
    <g transform={T}>
      <defs>
        {/* loops: darker at the top fold, bright satin band in the middle */}
        <linearGradient id={`${id}-lp`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(ribbon, -0.22)} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={shade(ribbon, -0.02)} />
        </linearGradient>
        {/* tails: dark on the outer edge, bright in the middle, medium on the inner edge */}
        <linearGradient id={`${id}-tl`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={shade(ribbon, -0.12)} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={shade(ribbon, -0.2)} />
        </linearGradient>
        <linearGradient id={`${id}-tr`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor={shade(ribbon, -0.12)} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={shade(ribbon, -0.2)} />
        </linearGradient>
        <linearGradient id={`${id}-kn`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(ribbon, 0.3)} />
          <stop offset="1" stopColor={shade(ribbon, -0.25)} />
        </linearGradient>
      </defs>

      {/* ---- TAILS (behind the loops) */}
      <Piece
        edge={edge}
        fill={`url(#${id}-tl)`}
        d="M428 258 C340 312 235 470 170 575 C135 630 105 665 75 686 L190 668 L175 806 C215 725 262 640 305 555 C350 465 410 355 472 268 Z"
      />
      <path d="M395 300 C320 390 255 520 205 650 L228 640 C275 540 330 430 420 300 Z" fill="#ffffff" opacity="0.3" />
      <path d="M472 268 C410 355 350 465 305 555 C262 640 215 725 175 806 L170 770 C205 700 252 625 290 548 C335 460 395 360 462 282 Z" fill={dark} opacity="0.35" />

      <Piece
        edge={edge}
        fill={`url(#${id}-tr)`}
        d="M486 262 C580 318 665 450 740 570 C775 625 815 676 860 700 L736 672 L756 815 C700 730 655 640 610 555 C560 460 505 372 462 282 Z"
      />
      <path d="M520 300 C590 390 660 520 720 660 L698 650 C640 540 580 440 500 305 Z" fill="#ffffff" opacity="0.3" />
      <path d="M462 282 C505 372 560 460 610 555 C655 640 700 730 756 815 L748 780 C705 705 662 625 622 548 C575 462 520 385 478 298 Z" fill={dark} opacity="0.35" />

      {/* ---- LEFT LOOP (big, open) */}
      <Piece
        edge={edge}
        fill={`url(#${id}-lp)`}
        d="M140 98 C250 100 360 150 424 198 L446 248 C380 284 250 320 130 278 C126 220 130 150 140 98 Z"
      />
      {/* back side of the ribbon showing at the top fold */}
      <path d="M146 108 C250 114 350 154 420 198 C340 168 240 146 150 138 Z" fill={dark} opacity="0.75" />
      <path d="M170 170 C240 190 330 215 420 235 C340 250 240 235 160 215 Z" fill="#ffffff" opacity="0.3" />
      <path d="M132 272 C250 314 380 282 440 246" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" opacity="0.7" />

      {/* ---- RIGHT LOOP (a bit smaller) */}
      <Piece
        edge={edge}
        fill={`url(#${id}-lp)`}
        d="M488 200 C556 142 660 98 745 97 C766 100 773 132 768 162 C760 206 700 238 640 258 C580 278 510 268 462 246 Z"
      />
      <path d="M488 202 C540 160 620 124 700 112 C640 140 560 175 500 215 Z" fill={dark} opacity="0.75" />
      <path d="M520 215 C590 180 670 150 740 140 C690 175 610 215 530 240 Z" fill="#ffffff" opacity="0.28" />
      <path d="M766 150 C752 190 710 222 650 250" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" opacity="0.7" />

      {/* ---- KNOT */}
      <Piece
        edge={edge}
        ew={3}
        fill={`url(#${id}-kn)`}
        d="M418 210 C428 190 482 186 495 206 C502 236 497 262 480 274 C456 282 430 270 420 252 C414 236 414 222 418 210 Z"
      />
      <g fill="none" strokeLinecap="round">
        <path d="M424 214 C440 232 462 252 484 268" stroke={dark} strokeWidth="4" opacity="0.6" />
        <path d="M438 196 C460 214 482 232 494 250" stroke={dark} strokeWidth="4" opacity="0.6" />
        <path d="M422 246 C440 232 458 214 476 194" stroke={dark} strokeWidth="4" opacity="0.6" />
        <path d="M430 222 C446 236 466 254 486 262" stroke={light} strokeWidth="3" opacity="0.6" />
        <path d="M444 204 C464 218 484 236 494 244" stroke={light} strokeWidth="3" opacity="0.6" />
      </g>
    </g>
  );
}
