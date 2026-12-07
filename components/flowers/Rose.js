import { shade } from "@/lib/color";

// Rose, 3/4 view from above (cup body, open ruffled top, two big wrapping outer petals, curly sepals).
// Own drawing, flat 3-tone style: light / base / dark are derived from `color`.
// Drawn in a 900x900 design space, scaled into local units (~95 wide, ~116 tall, centered near 0,0).
// Stem attach point is at local (0, 52).
// views: front | left | right | side

function tones(color) {
  const h = color.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  if (lum > 0.8) return { light: "#ffffff", mid: shade(color, -0.03), base: shade(color, -0.07), dark: shade(color, -0.22) };
  return { light: shade(color, 0.3), mid: shade(color, 0.12), base: color, dark: shade(color, -0.16) };
}

export function RoseDefs() {
  return null;
}

export default function Rose({ color, view = "front" }) {
  const { light, mid, base, dark } = tones(color);
  const faceT = view === "side" ? "translate(0 148) scale(1 0.55)" : undefined;
  const outer =
    view === "left" ? "scale(-1 1) rotate(10)" : view === "right" ? "rotate(10)" : view === "side" ? "scale(0.92 1)" : undefined;

  return (
    <g transform={outer}>
      <g transform="translate(-74 -75) scale(0.16667)">
        {/* far flap (dark) behind the body */}
        <path d="M215 215 C170 190 110 195 85 230 C65 270 70 340 90 365 C105 380 135 385 150 375 L235 300 Z" fill={dark} />

        {/* sepals (curly leaves under the bulb) */}
        <g fill="#15803d">
          <path d="M470 730 C430 752 385 738 345 758 C322 770 322 796 350 794 C385 792 430 776 474 764Z" />
          <path d="M480 730 C535 750 595 720 648 730 C680 744 676 782 640 790 C600 790 560 772 478 764Z" />
          <path d="M455 735 C440 780 430 810 445 840 C470 830 485 790 490 735Z" fill="#166534" />
        </g>
        <path d="M468 730 C452 760 440 790 446 828 C452 800 466 770 478 735Z" fill="#4ade80" opacity="0.55" />
        {/* soft shadow under the open top */}
        <path d="M240 300 C300 345 400 360 480 358 C560 355 640 335 675 300 C650 340 560 372 470 372 C380 372 290 350 240 300Z" fill={dark} opacity="0.55" />

        {/* body */}
        <path d="M150 400 C130 330 170 270 225 255 L650 280 C700 330 715 430 710 520 C700 620 620 710 520 735 C430 750 340 740 290 700 C220 640 175 520 150 400Z" fill={base} />
        {/* body shadow (dark crescent along the bottom) */}
        <path d="M185 455 C230 470 270 600 330 650 C400 690 520 680 600 640 C660 610 700 570 710 520 C700 620 620 710 520 735 C430 750 340 740 290 700 C240 650 200 560 185 455Z" fill={dark} />

        {/* inner petal between the two outer petals */}
        <path d="M425 335 C510 345 600 385 610 450 C570 495 485 505 425 545 C380 495 372 395 425 335Z" fill={mid} />
        <path d="M430 350 C500 365 565 395 585 440" stroke={light} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.55" />
        {/* petal fold lines on the body */}
        <g stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.38">
          <path d="M230 330 C270 400 300 470 330 560" />
          <path d="M610 340 C640 400 650 460 630 520" />
          <path d="M440 560 C480 575 540 575 590 555" />
          <path d="M300 520 C340 560 400 580 470 578" />
          <path d="M520 400 C560 430 575 470 560 510" />
        </g>
        {/* extra curled petal layers on the body */}
        <path d="M548 392 C610 384 668 424 680 486 C650 470 612 470 580 484 C554 462 538 428 548 392Z" fill={mid} opacity="0.8" />
        <path d="M560 408 C605 410 645 436 662 470" stroke={light} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.5" />
        {/* bottom outer petals: layered petals wrapping the base of the bulb */}
        <path d="M470 636 C545 644 625 622 680 548 C694 592 682 646 646 690 C596 732 504 744 424 730 C424 690 444 650 470 636Z" fill={mid} />
        <path d="M420 722 C490 738 580 722 648 680 C634 712 590 736 530 738 C480 740 440 732 420 722Z" fill={base} />
        <path d="M296 688 C332 716 364 726 394 726 C372 704 356 682 346 654 C322 662 302 674 296 688Z" fill={mid} opacity="0.9" />
        <path d="M474 640 C545 648 622 628 676 556 M312 690 C336 702 360 708 382 710" stroke={shade(light, 0.4)} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.6" />
        <path d="M440 690 C510 690 590 660 640 610 M420 726 C500 738 580 722 640 684" stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.35" />

        {/* open top (face) */}
        <g transform={faceT}>
          <path d="M190 160 C185 110 215 90 250 105 C290 120 300 80 340 65 C390 55 420 70 430 85 C470 70 520 70 555 90 C575 105 585 90 610 100 C660 100 710 120 735 160 C745 200 700 270 650 300 C600 330 520 330 470 330 C400 335 330 330 270 300 C220 280 200 220 190 160Z" fill={light} />
          <path d="M250 175 C270 140 330 130 390 135 C450 160 520 130 560 130 C620 150 670 190 640 245 C610 290 530 305 450 305 C370 305 290 290 255 240 C245 215 245 195 250 175Z" fill={base} />
          <path d="M300 190 C330 160 420 175 460 185 C520 175 560 175 600 205 C620 230 590 270 540 280 C470 290 390 285 330 255 C300 235 290 210 300 190Z" fill={light} />
          <path d="M340 195 C360 180 410 195 440 200 C470 185 520 190 540 215 C520 245 470 255 430 250 C390 255 350 235 340 195Z" fill={base} />
          <path d="M400 215 C420 205 450 220 440 240 C420 245 400 240 400 215Z" fill={light} />
          <path d="M300 215 C330 225 350 230 380 232" stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.5" />
          <path d="M470 225 C500 215 530 222 548 238" stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.5" />
          <g stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.4">
            <path d="M285 292 C310 306 340 314 372 318" />
            <path d="M600 285 C575 302 540 314 505 320" />
            <path d="M205 190 C215 230 235 262 262 284" />
            <path d="M722 178 C718 220 695 258 660 288" />
          </g>
          <path d="M240 130 C270 100 320 95 350 92 M470 92 C520 90 570 100 600 118" stroke={shade(light, 0.4)} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.55" />
          <path d="M360 262 C400 275 460 275 510 262" stroke={dark} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.4" />
          {/* extra side petals along the rim of the open top */}
          <path d="M258 222 C256 186 284 160 326 156 C298 174 284 198 286 228 C288 250 304 264 330 272 C288 272 260 252 258 222Z" fill={mid} opacity="0.9" />
          <path d="M640 214 C642 178 614 152 572 150 C602 168 616 192 614 222 C612 246 596 260 570 268 C612 268 640 246 640 214Z" fill={mid} opacity="0.9" />
          <path d="M270 205 C278 182 298 166 322 160 M630 205 C624 182 602 164 578 156" stroke={shade(light, 0.4)} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.6" />
        </g>

        {/* left outer petal: flares out at the top-left, sweeps down to a point */}
        <path d="M125 320 C120 285 150 270 190 280 C220 290 230 320 245 350 C300 400 350 450 370 520 C380 560 380 600 380 630 C365 600 350 560 320 520 C280 470 230 450 190 440 C150 410 130 360 125 320Z" fill={light} />
        {/* right outer petal: flares out at the top-right, wraps down-left */}
        <path d="M690 300 C720 268 765 252 770 285 C776 332 742 392 702 440 C662 490 600 512 540 516 C470 526 420 562 395 612 C380 642 375 682 388 712 C360 690 352 650 362 610 C380 540 440 495 520 470 C580 450 625 420 650 370 C668 340 680 320 690 300Z" fill={light} />
        {/* shine on the outer petals */}
        <path d="M150 300 C165 285 190 290 205 312 M262 380 C300 420 335 470 350 520" stroke={shade(light, 0.4)} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.5" />
        <path d="M735 295 C745 310 735 340 715 375 M640 470 C590 495 540 495 500 515" stroke={shade(light, 0.4)} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.5" />
        {/* small curl where the petals meet */}
        <path d="M372 560 C378 600 372 650 388 700" stroke={light} strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}
