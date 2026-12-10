// Small hearts, sparkles and petals that drift around the landing hero. Decorative only.
const HEART = "M12 21s-7.5-4.6-9.5-9.2C1.2 8.7 3 5.5 6.2 5.5c1.9 0 3.3 1 3.8 2.2.5-1.2 1.9-2.2 3.8-2.2 3.2 0 5 3.2 3.7 6.3C19.5 16.4 12 21 12 21z";
const SPARKLE = "M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z";
const PETAL = "M12 2c4 3.5 6 7 6 10.5A6 6 0 0 1 12 19a6 6 0 0 1-6-6.5C6 9 8 5.5 12 2z";

const BITS = [
  { d: HEART, c: "#fb7185", s: 26, top: "6%", left: "4%", rot: "-12deg", dur: "7s", delay: "0s" },
  { d: SPARKLE, c: "#fcd34d", s: 20, top: "14%", left: "44%", rot: "0deg", dur: "5s", delay: "-2s" },
  { d: PETAL, c: "#f9a8d4", s: 22, top: "70%", left: "6%", rot: "20deg", dur: "8s", delay: "-3s" },
  { d: HEART, c: "#f43f7a", s: 18, top: "8%", left: "92%", rot: "14deg", dur: "6s", delay: "-1s" },
  { d: SPARKLE, c: "#fda4af", s: 16, top: "52%", left: "96%", rot: "0deg", dur: "5.5s", delay: "-4s" },
  { d: PETAL, c: "#fbcfe8", s: 26, top: "88%", left: "52%", rot: "-25deg", dur: "9s", delay: "-2s" },
  { d: HEART, c: "#fda4af", s: 14, top: "40%", left: "48%", rot: "8deg", dur: "7.5s", delay: "-5s" },
];

export default function FloatingBits() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {BITS.map((b, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={b.s}
          height={b.s}
          className={`float-bit ${i > 3 ? "max-sm:hidden" : ""}`}
          style={{ top: b.top, left: b.left, "--rot": b.rot, "--dur": b.dur, "--delay": b.delay, opacity: 0.85 }}
        >
          <path d={b.d} fill={b.c} />
        </svg>
      ))}
    </div>
  );
}
