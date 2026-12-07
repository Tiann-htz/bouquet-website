// shade(hex, amt): amt -1..1. Negative = darker (mix with black), positive = lighter (mix with white)
export function shade(hex, amt) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const t = amt < 0 ? 0 : 255;
    return Math.round(v + (t - v) * Math.abs(amt));
  });
  return `#${ch.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
