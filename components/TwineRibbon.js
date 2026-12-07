import { shade } from "@/lib/color";

// "Twine bow" ribbon, traced from ribbonsforsvg/Twine Bow Component Breakdown.png (big bow, front view).
// A thin twisted string: one open loop each side, a small wrapped knot, two long curved tails with frayed ends.
// Shapes are written in the reference picture's own pixel space (knot at 458,272) and ONE transform puts the
// knot on the bow centre (0,0). The caller moves (0,0) to the neck (150,318).
// Colors come from the ribbon color only (shade), so every color in RIBBONS works.
const T = "scale(0.12) translate(-458 -272)";

const LEFT_LOOP =
  "M452 272 C400 262 300 300 240 325 C180 335 140 300 135 260 C135 215 190 180 250 185 C330 190 400 245 456 270";
const RIGHT_LOOP =
  "M464 270 C520 285 620 310 700 300 C760 290 785 245 770 215 C750 175 690 175 640 195 C570 220 500 250 462 268";
const LEFT_TAIL = "M452 278 C420 330 360 380 320 440 C280 510 250 570 200 610 C150 650 110 680 80 715";
const RIGHT_TAIL = "M466 278 C500 330 560 390 600 455 C640 520 690 580 740 640 C780 690 810 725 832 750";

// One piece of twisted string: dark outline, body color, then dashed light/dark strands for the twist.
function Strand({ d, w = 16, edge, body, light, dark }) {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke={edge} strokeWidth={w + 2.5} strokeLinecap="round" />
      <path d={d} stroke={body} strokeWidth={w} strokeLinecap="round" />
      <path d={d} stroke={light} strokeWidth={w * 0.55} strokeDasharray="12 15" strokeLinecap="butt" opacity="0.9" />
      <path d={d} stroke={dark} strokeWidth={w * 0.4} strokeDasharray="9 18" strokeDashoffset="8" strokeLinecap="butt" opacity="0.6" />
    </g>
  );
}

export function TwineBow({ uid, ribbon }) {
  const edge = shade(ribbon, -0.5);
  const body = shade(ribbon, -0.05);
  const light = shade(ribbon, 0.45);
  const dark = shade(ribbon, -0.35);
  const s = { edge, body, light, dark };

  return (
    <g transform={T} data-uid={uid}>
      {/* tails first, loops over them */}
      <Strand d={LEFT_TAIL} {...s} />
      <Strand d={RIGHT_TAIL} {...s} />
      {/* frayed ends */}
      <g fill="none" stroke={edge} strokeWidth="2.5" strokeLinecap="round">
        <path d="M80 715 L68 726 M80 715 L84 731 M80 715 L72 706" />
        <path d="M832 750 L846 758 M832 750 L826 766 M832 750 L842 744" />
      </g>
      <Strand d={LEFT_LOOP} {...s} />
      <Strand d={RIGHT_LOOP} {...s} />

      {/* ---- KNOT: a few short wraps */}
      <g fill="none" strokeLinecap="round">
        <path d="M438 262 C446 252 472 252 480 262 C484 276 472 290 458 290 C444 290 434 276 438 262 Z" stroke={edge} strokeWidth="23" />
        <path d="M438 262 C446 252 472 252 480 262 C484 276 472 290 458 290 C444 290 434 276 438 262 Z" stroke={body} strokeWidth="17" />
        <path d="M440 258 L476 286 M444 286 L478 262 M450 254 L470 292" stroke={dark} strokeWidth="4.5" opacity="0.7" />
        <path d="M444 262 L472 282" stroke={light} strokeWidth="4" opacity="0.8" />
      </g>
    </g>
  );
}
