// TEMPORARY dev-only helper: returns one /create picker thumbnail as a plain SVG string, so scripts/export-thumbs.mjs can turn it into an image.
// It draws the SAME parts with the SAME numbers as components/PartThumbs.js (and the first slot of components/Bouquet.js for flowers).
// It never runs in production.
import { svgString } from "@/lib/svgString";
import FullFlower from "@/components/flowers/FullFlower";
import { BabysBreathSprig } from "@/components/flowers/BabysBreath";
import Carnation from "@/components/flowers/Carnation";
import Eucalyptus from "@/components/flowers/Eucalyptus";
import Lavender from "@/components/flowers/Lavender";
import PinkLily from "@/components/flowers/PinkLily";
import { WrapperDefs, WrapperBack, WrapperFront } from "@/components/Wrapper";
import { SLOTS, fitSlot, VARIANTS, GATHER, FIT_KEYS } from "@/lib/bouquetSlots";

const STEM_PAD = 60; // empty margin around the 300x400 canvas for kind=stem (same as scripts/export-stems.mjs)

const FILLER_PARTS = {
  babysbreath: { box: "-188.3 -355.5 376 376", draw: () => <BabysBreathSprig seed={1} /> },
  eucalyptus: { box: "-150 -377.2 395.5 395.5", draw: () => <Eucalyptus seed={2} flip={false} /> },
  lavender: { box: "-210.1 -370.8 413 413", draw: () => <Lavender seed={2} flip={false} /> },
  carnation: { box: "-200.3 -386.3 405.5 405.5", draw: () => <Carnation color="#f7a0b6" /> },
  pinklily: { box: "-199.4 -380.7 399.2 399.2", draw: () => <PinkLily seed={2} flip={false} /> },
};

const FLOWER_BOX = "75 50 150 150";
const WRAPPER_BOX = "0 70 300 320";

// first flower slot of components/Bouquet.js: head (150,114), no tilt, facing front, seed 1, variant "gentle", stems end at (150,305)
function flowerSvg(type, color) {
  const common = { type, color, head: [150, 114], gather: [150, 305], tilt: 0, seed: 1, variant: "gentle" };
  return (
    svgString(<FullFlower {...common} id="ts0" parts="stem" />) + svgString(<FullFlower {...common} id="th0" view="front" parts="head" />)
  );
}

function wrapperSvg(wrapper, style) {
  return (
    `<defs>${svgString(<WrapperDefs uid="t" wrapper={wrapper} />)}</defs>` +
    svgString(<WrapperBack wrapper={wrapper} style={style} />) +
    svgString(<WrapperFront uid="t" wrapper={wrapper} style={style} />)
  );
}

export async function GET(request) {
  if (process.env.NODE_ENV === "production") return new Response("not found", { status: 404 });
  const q = new URL(request.url).searchParams;
  const kind = q.get("kind");
  let box;
  let inner;
  if (kind === "filler") {
    const part = FILLER_PARTS[q.get("id")];
    if (!part) return new Response("unknown filler", { status: 400 });
    box = part.box;
    inner = `<g>${svgString(part.draw())}</g>`;
  } else if (kind === "flower") {
    box = FLOWER_BOX;
    inner = flowerSvg(q.get("type"), q.get("color"));
  } else if (kind === "wrapper") {
    box = WRAPPER_BOX;
    inner = wrapperSvg(q.get("wrapper"), q.get("style"));
  } else if (kind === "stem") {
    // one rose's stem + leaves in full bouquet-canvas coordinates (300x400 plus STEM_PAD on every side), for scripts/export-stems.mjs
    const slot = Number(q.get("slot"));
    const fit = q.get("fit") || "default";
    if (!Number.isInteger(slot) || slot < 0 || slot >= SLOTS.length) return new Response("bad slot", { status: 400 });
    if (!FIT_KEYS.includes(fit)) return new Response("bad fit", { status: 400 });
    const s = fitSlot(SLOTS[slot], fit); // "default" is not a SLOT_FIT key, so fitSlot leaves the slot as it is
    inner = svgString(
      <FullFlower
        type="rose"
        id={`st${slot}`}
        head={[s.x, s.y]}
        gather={GATHER}
        tilt={s.tilt}
        seed={slot * 3 + 1}
        variant={VARIANTS[slot % VARIANTS.length]}
        parts="stem"
      />
    );
    box = `${-STEM_PAD} ${-STEM_PAD} ${300 + 2 * STEM_PAD} ${400 + 2 * STEM_PAD}`;
  } else {
    return new Response("unknown kind", { status: 400 });
  }
  const [, , w, h] = box.split(" ").map(Number);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${h}">${inner}</svg>`;
  return new Response(svg, { headers: { "content-type": "image/svg+xml" } });
}
