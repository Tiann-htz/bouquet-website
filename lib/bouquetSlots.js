// Flower slot numbers of the bouquet (canvas 300x400), shared by components/Bouquet.js and the dev export route (app/api/dev-thumb-svg).
// Kept in a plain module (no "use client") so the server route can call fitSlot() too. Change numbers HERE only.
// Flower slots follow the arrangement approved in /lab "Bouquet preview" (first flower = center top).
// x, y = head center. tilt = lean in degrees. view = facing.
export const SLOTS = [
  { x: 150, y: 114, tilt: 0, view: "front" },
  { x: 98, y: 152, tilt: -16, view: "left" },
  { x: 202, y: 146, tilt: 16, view: "right" },
  { x: 150, y: 200, tilt: 0, view: "front" },
  { x: 58, y: 196, tilt: -34, view: "left" },
  { x: 242, y: 190, tilt: 34, view: "right" },
  { x: 200, y: 226, tilt: 10, view: "front" },
];

// Boat and pleated wrappers have a lower rim: flowers move down, fillers shrink toward the gather point.
export const SLOT_FIT = {
  boat: { dyTop: 38, dyBottom: 22, sx: 0.95 },
  pleated: { dyTop: 42, dyBottom: 24, sx: 0.78 },
};
const SLOT_TOP = 114;
const SLOT_SPAN = 112;
export function fitSlot(slot, style) {
  const f = SLOT_FIT[style];
  if (!f) return slot;
  const t = (slot.y - SLOT_TOP) / SLOT_SPAN;
  return {
    ...slot,
    x: 150 + (slot.x - 150) * f.sx,
    y: slot.y + f.dyTop + (f.dyBottom - f.dyTop) * t,
  };
}

export const VARIANTS = ["gentle", "s", "right", "left"];
export const GATHER = [150, 305];

// Which slot-fit a bouquet uses: "boat", "pleated", or "default" (layered, scallop, and no wrapper at all).
export const fitKey = (wrapperStyle, showWrapper = true) => (showWrapper && SLOT_FIT[wrapperStyle] ? wrapperStyle : "default");
export const FIT_KEYS = ["default", "boat", "pleated"];
