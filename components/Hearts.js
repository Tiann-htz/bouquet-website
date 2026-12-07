function hexRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  const A = hexRgb(a);
  const B = hexRgb(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Heart centered at (0,0): about 96 wide x 86 tall (lobes at y -42, tip at y 40).
export const HEART_D = "M0 40C-52 4 -48 -38 -24 -42C-10 -44 0 -34 0 -26C0 -34 10 -44 24 -42C48 -38 52 4 0 40Z";
export const HEART_SIZES = { s: 0.5, m: 0.75, l: 1.05 };

// Small heart sticker for the bouquet. Origin = heart center.
export function HeartSticker({ color = "#e11d48", size = "m", border = true }) {
  const k = typeof size === "number" ? size : HEART_SIZES[size] || HEART_SIZES.m;
  const t = {
    light: mix(color, "#ffffff", 0.55),
    deep: mix(color, "#2b0a14", 0.45),
    rim: mix(color, "#3a0f1e", 0.62),
  };
  const sw = Math.max(2.8, 1.8 / k);
  return (
    <g transform={`scale(${k})`}>
      {border && (
        <path d={HEART_D} fill="#ffffff" stroke="#f3d6de" strokeWidth="3" strokeLinejoin="round" transform="translate(0 -1) scale(1.14)" />
      )}
      <path d={HEART_D} fill={color} stroke={t.rim} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M0 40C52 4 48 -38 24 -42C34 -20 30 8 0 40Z" fill={t.deep} opacity="0.22" />
      <path d={HEART_D} fill={t.light} opacity="0.3" transform="translate(-5 -6) scale(0.66)" />
      <ellipse cx="-27" cy="-23" rx="10" ry="5.5" transform="rotate(-42 -27 -23)" fill="#ffffff" opacity="0.6" />
      <circle cx="-12" cy="-33" r="2.6" fill="#ffffff" opacity="0.6" />
    </g>
  );
}

// Soft floating hearts for backgrounds. Deterministic by seed. Pass an increasing `t` to drift them upward.
export function FloatingHearts({ color = "#f472b6", count = 12, seed = 1, w = 360, h = 270, t = 0 }) {
  const r = rng(seed);
  const items = Array.from({ length: count }, (_, i) => ({
    x: 22 + (((i * 5) % count) + r() * 0.8) * ((w - 44) / count),
    y0: r() * h,
    k: 0.22 + r() * 0.4,
    rot: -28 + r() * 56,
    op: 0.45 + r() * 0.45,
    sp: 0.35 + r() * 0.5,
    ph: r() * 6.28,
    tone: r() * 0.5,
  }));
  return (
    <g>
      {items.map((it, i) => {
        const yy = (((it.y0 - t * it.sp) % h) + h) % h;
        const fade = Math.max(0, Math.min(1, yy / 50, (h - yy) / 50));
        const x = it.x + Math.sin(t / 30 + it.ph) * 8;
        const o = it.op * fade;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${it.rot.toFixed(0)}) scale(${it.k.toFixed(2)})`} opacity={o.toFixed(2)}>
            <path d={HEART_D} fill={mix(color, "#ffffff", it.tone)} />
            <ellipse cx="-27" cy="-23" rx="10" ry="5.5" transform="rotate(-42 -27 -23)" fill="#ffffff" opacity="0.55" />
          </g>
        );
      })}
    </g>
  );
}

export default HeartSticker;
