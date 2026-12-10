import { shade } from "@/lib/color";

// "Scalloped fan" wrapper, traced from the lavender sheet (wrappers/Lavender Bouquet Wrapper Assembly Guide.png).
// Two-tone paper: outside = w.color, lining = w.lining (pale pink in the reference).
// Shapes are written in the reference picture's own pixel space (1536 x 1024, "Empty Wrapper" on the left)
// and scaled into the 300x400 bouquet canvas by ONE transform. The neck (where the ribbon sits) is at
// (421,664) in the picture and lands on (150,318).
//   back  : wavy-topped lavender sheets fanned out, big pale pink inner sheet with a wavy top
//   front : pink lining folded over the rim, left and right flaps (outside shows) cone down to the neck,
//           narrow pleated tail with the pink lining showing in the middle
// The ribbon is NOT part of this file (see Bow in Wrapper.js).
const T = "translate(150 318) scale(0.295) translate(-421 -664)";

function Grads() {
  return (
    <defs>
      <linearGradient id="scl-streak" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000000" stopOpacity="0.1" />
        <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.22" />
        <stop offset="0.7" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.14" />
      </linearGradient>
      <linearGradient id="scl-down" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="0.6" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id="scl-up" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000000" stopOpacity="0.3" />
        <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0.14" />
      </linearGradient>
      <linearGradient id="scl-top" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
        <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

// One sheet of paper, same recipe as Layered folds: edge-coloured outline (w.edge), softly rounded
// corners (round-joined strokes), light shading. Colours always come from shade(w.color, ...).
function Sheet({ d, fill, edge, mode = "down", streak = true, r = 8, ew = 3 }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={d} fill={edge} stroke={edge} strokeWidth={r + ew * 2} />
      <path d={d} fill={fill} stroke={fill} strokeWidth={r} />
      {streak && <path d={d} fill="url(#scl-streak)" />}
      {mode !== "none" && <path d={d} fill={`url(#scl-${mode})`} />} 
    </g>
  );
}

const liningOf = (w) => shade(w.color, 0.6);

export function ScallopBack({ w }) {
  const c = w.color;
  const l = liningOf(w);
  const e = w.edge;
  return (
    <g transform={T} strokeLinejoin="round" strokeLinecap="round">
      <Grads />
      {/* body behind everything so no gaps show at the sides */}
      <path d="M239 208 L673 230 L610 470 L421 650 L330 470Z" fill={shade(c, -0.22)} />

      {/* far left sheets (outside colour) */}
      <Sheet d="M27 277 Q58 248 97 235 L215 487 L134 481 L46 364Z" fill={shade(c, -0.04)} edge={e} />
      <Sheet d="M73 200 Q108 190 152 167 L250 470 L160 395Z" fill={shade(c, -0.12)} edge={e} />

      {/* far right sheets */}
      <Sheet d="M717 161 L695 187 Q735 200 766 225 L779 335 L690 440 L650 330Z" fill={shade(c, -0.14)} edge={e} />
      <Sheet d="M643 99 Q652 116 645 132 L717 161 L690 280 L640 345 L590 230Z" fill={shade(c, -0.06)} edge={e} />

      {/* main back band: wavy top rim, lavender */}
      <Sheet
        d="M178 125 Q200 88 222 86 Q255 96 283 85 Q312 74 342 54 Q385 84 423 81 Q472 78 520 39 Q540 80 559 98 Q600 108 643 99 L645 132 L690 190 L640 340 L560 330 L330 330 L270 351 L230 250Z"
        fill={shade(c, 0.02)}
        edge={e}
        mode="none"
      />
      <path d="M178 125 Q200 88 222 86 Q255 96 283 85 Q312 74 342 54 Q385 84 423 81 Q472 78 520 39 Q540 80 559 98 Q600 108 643 99 L640 200 L230 200Z" fill="url(#scl-top)" />

      {/* pale pink lining sheet, upper left */}
      <Sheet d="M134 145 Q160 138 178 125 Q196 90 222 86 L283 85 L300 330 L270 351 L230 250Z" fill={l} edge={e} mode="down" />

      {/* big pale pink inner sheet, wavy top */}
      <Sheet
        d="M239 208 C290 198 322 192 360 184 C395 176 410 168 428 169 C480 175 505 198 540 205 C560 210 570 214 581 219 L673 230 L590 400 L520 520 L423 562 L330 470 L270 351Z"
        fill={shade(l, -0.06)}
        edge={e}
        mode="down"
      />
      <g stroke={shade(c, -0.3)} strokeWidth="4" fill="none" opacity="0.18">
        <path d="M300 220 Q340 360 400 540" />
        <path d="M470 190 Q470 360 440 550" />
        <path d="M620 230 Q570 380 500 530" />
      </g>
    </g>
  );
}

export function ScallopFront({ w }) {
  const c = w.color;
  const l = liningOf(w);
  const e = w.edge;
  const dark = shade(c, -0.5);
  return (
    <g transform={T} strokeLinejoin="round" strokeLinecap="round">
      <Grads />

      {/* ---- TAIL: narrow pleated bundle, lining showing in the middle, pointed ends */}
      <Sheet d="M476 700 L559 844 L538 867 L494 900 L470 905Z" fill={shade(l, -0.04)} edge={e} mode="up" />
      <Sheet d="M353 692 L261 850 L292 854 L309 876 L371 905 L400 690Z" fill={shade(c, 0.1)} edge={e} mode="up" />
      <Sheet d="M406 683 L436 683 L460 905 L390 912Z" fill={l} edge={e} mode="up" />
      <Sheet d="M384 900 L440 790 L489 900 L416 938Z" fill={shade(c, -0.08)} edge={e} mode="none" />
      <Sheet d="M440 690 L500 690 L559 844 L538 867 L494 900 L460 905Z" fill={shade(c, -0.02)} edge={e} mode="up" />
      <g stroke={dark} strokeWidth="4" fill="none" opacity="0.3">
        <path d="M400 700 L384 900" />
        <path d="M440 700 L470 900" />
        <path d="M470 700 L520 880" />
      </g>

      {/* neck: the paper gathered into a narrow band, the ribbon sits on it */}
      <Sheet d="M392 625 Q421 650 450 625 L452 705 L390 705Z" fill={shade(c, -0.1)} edge={e} mode="none" streak={false} />

      {/* ---- LEFT SIDE: pink lining folded over, then the lavender flap in front */}
      <Sheet d="M46 364 Q75 350 112 358 Q138 362 143 372 Q165 395 178 417 Q150 425 125 430 Q100 424 81 412 Q60 395 46 364Z" fill={l} edge={e} mode="none" />
      <Sheet d="M119 261 Q190 290 230 311 Q258 335 274 368 Q300 410 323 452 Q342 485 358 518 Q320 506 301 503 Q250 460 204 446 Q180 440 160 438 Q140 436 125 430Z" fill={l} edge={e} mode="down" />
      <Sheet d="M86 420 Q115 428 160 438 Q250 460 301 503 Q335 515 358 518 Q385 535 406 560 Q420 600 424 690 L395 690 Q340 650 300 625 Q285 622 279 617 Q250 605 235 587 Q160 510 86 420Z" fill={shade(c, 0.06)} edge={e} />
      <path d="M160 440 Q250 462 301 505 Q335 517 358 520" fill="none" stroke={shade(l, 0.3)} strokeWidth="4" opacity="0.8" />
      <g stroke={dark} strokeWidth="4" fill="none" opacity="0.2">
        <path d="M150 470 Q260 560 395 680" />
        <path d="M230 520 Q320 590 405 665" />
      </g>

      {/* ---- RIGHT SIDE */}
      <Sheet d="M730 320 Q755 322 779 335 Q745 375 700 410 Q675 418 652 419 Q668 400 690 380Z" fill={l} edge={e} mode="none" />
      <Sheet d="M476 500 Q540 410 581 333 Q634 318 717 301 Q705 340 690 380 Q672 405 652 419 Q610 432 572 440 Q530 448 494 459Z" fill={l} edge={e} mode="down" />
      <Sheet d="M652 419 Q690 420 713 420 Q690 445 669 462 Q620 495 572 534 Q545 560 520 595 Q490 625 450 690 L430 690 Q470 600 500 560 Q495 510 494 459 Q530 448 572 440Z" fill={shade(c, -0.08)} edge={e} />
      <Sheet d="M440 588 Q480 545 540 536 Q585 528 603 550 Q585 575 555 595 Q500 630 440 690 L424 690Z" fill={shade(c, 0.04)} edge={e} />
      <path d="M494 459 Q540 440 572 440 L652 419" fill="none" stroke={shade(l, 0.3)} strokeWidth="4" opacity="0.8" />
    </g>
  );
}
