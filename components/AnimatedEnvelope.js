"use client";
// Envelope for /view: the SAME drawing as <Envelope />, but split into stacked layers so the opening animation
// runs as CSS transforms on whole layers (smooth, no React re-render and no SVG repaint on every frame).
//   step 0 = closed, 1 = flap opens, 2 = letter card slides out.
// Layers, bottom to top: back, inside of the flap, letter card, pocket (static), outside of the flap + wax seal.
// The flap closes its outside face (scaleY 1 -> 0) and then shows its inside face (scaleY 0 -> -1), around the top edge.
import { memo, useMemo } from "react";
import { EnvelopeBack, EnvelopeFlap, EnvelopePocket, LetterCard, WaxSeal, palette } from "@/components/Envelope";

const VB_TOP = -112;
const VB_H = 236;
const VB = `-170 ${VB_TOP} 340 ${VB_H}`;
const HINGE_Y = (((-100 - VB_TOP) / VB_H) * 100).toFixed(2); // top edge of the envelope body, in % of the box height
const LETTER_UP = (((0.62 * 122) / VB_H) * 100).toFixed(2); // letter slides up by this % of the box height
const FLAP_FLIP = 400; // ms per half of the flap turn

function Layer({ children, style, className = "" }) {
  return (
    <span className={`absolute inset-0 block ${className}`} style={style} aria-hidden="true">
      <svg viewBox={VB} className="block h-full w-full overflow-visible">
        {children}
      </svg>
    </span>
  );
}

// The drawings are memoized: when `step` changes only the style of each Layer changes (a CSS transition).
// Without this, React rebuilt every SVG node (patterns, clipPaths) on each step, which froze phones for seconds.
const BackArt = memo(function BackArt({ p }) {
  return <EnvelopeBack p={p} />;
});
const InsideFlapArt = memo(function InsideFlapArt({ p }) {
  return <EnvelopeFlap p={p} inside />;
});
const LetterArt = memo(function LetterArt({ p }) {
  return <LetterCard p={p} />;
});
const PocketArt = memo(function PocketArt({ p, seed, id, pattern, variant }) {
  // baked: the gift page shows heavy patterns (the rose one) as a pre-made image, see EnvelopePattern in Envelope.js
  return <EnvelopePocket p={p} seed={seed} id={id} pattern={pattern} variant={variant} baked />;
});
const OutsideFlapArt = memo(function OutsideFlapArt({ p }) {
  return (
    <>
      <EnvelopeFlap p={p} />
      <g transform="translate(0 -10)">
        <WaxSeal p={p} />
      </g>
    </>
  );
});

function AnimatedEnvelope({ color = "#b9a2e0", seed = 1, step = 0, id = "env", pattern = true, variant = "lavender", className = "" }) {
  const p = useMemo(() => palette(color), [color]); // stable object, so the memoized drawings above can skip re-rendering
  const flapOpen = step >= 1;
  const letterOut = step >= 2;
  const hinge = `50% ${HINGE_Y}%`;
  return (
    <span className={`relative block w-full ${className}`} style={{ aspectRatio: `340 / ${VB_H}` }}>
      <Layer>
        <BackArt p={p} />
      </Layer>

      {/* inside of the flap: appears when the outside face has turned edge-on, then swings up */}
      <Layer
        className="motion-reduce:transition-none"
        style={{
          transformOrigin: hinge,
          transform: flapOpen ? "scaleY(-1)" : "scaleY(0)",
          visibility: flapOpen ? "visible" : "hidden",
          transition: `transform ${FLAP_FLIP}ms ease-out ${FLAP_FLIP}ms, visibility 0s linear ${FLAP_FLIP}ms`,
          willChange: "transform",
        }}
      >
        <InsideFlapArt p={p} />
      </Layer>

      {/* letter card, hidden behind the pocket until it slides up */}
      <Layer
        className="motion-reduce:transition-none"
        style={{
          transform: letterOut ? `translateY(-${LETTER_UP}%)` : "translateY(0)",
          transition: "transform 800ms ease-out",
          willChange: "transform",
        }}
      >
        <LetterArt p={p} />
      </Layer>

      {/* static pocket: drawn once, never repainted while the animation runs */}
      <Layer className="drop-shadow-lg">
        <PocketArt p={p} seed={seed} id={id} pattern={pattern} variant={variant} />
      </Layer>

      {/* outside of the flap with the wax seal: turns edge-on first, then disappears */}
      <Layer
        className="motion-reduce:transition-none"
        style={{
          transformOrigin: hinge,
          transform: flapOpen ? "scaleY(0)" : "scaleY(1)",
          visibility: flapOpen ? "hidden" : "visible",
          transition: `transform ${FLAP_FLIP}ms ease-in, visibility 0s linear ${FLAP_FLIP}ms`,
          willChange: "transform",
        }}
      >
        <OutsideFlapArt p={p} />
      </Layer>
    </span>
  );
}

export default memo(AnimatedEnvelope);
