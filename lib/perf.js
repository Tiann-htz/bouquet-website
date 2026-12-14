// How heavy the animations of the gift page may be, so a slow phone gets a lighter version of the same show.
//   high = everything: flowers bloom one by one, floating hearts, blurred photo viewer with 3D tilt
//   mid  = same bloom, fewer floating hearts, photo viewer without blur and tilt
//   low  = lightest: still background, the bouquet is ONE layer that fades in, photos just fade, simple photo viewer
// The tier comes from what the browser says about the device (RAM, CPU cores, data saver) and is lowered when a short
// CPU speed test (a few ms) shows a slow phone. Phones that do not report their RAM (iPhones) are covered by the speed test.
// Testing: add &perf=low (or mid / high) to the link to force a tier.
const ORDER = ["low", "mid", "high"];

export function forcedTier() {
  try {
    const p = new URLSearchParams(window.location.search).get("perf");
    return ORDER.includes(p) ? p : null;
  } catch {
    return null;
  }
}

// From what the browser tells us. No window (server) = "high", it renders nothing there anyway.
export function detectTier() {
  if (typeof window === "undefined") return "high";
  const forced = forcedTier();
  if (forced) return forced;
  let score = 2;
  const mem = navigator.deviceMemory; // GB, rounded down to 0.25 / 0.5 / 1 / 2 / 4 / 8 (Chrome on Android; not on iPhones)
  if (typeof mem === "number") score = Math.min(score, mem <= 2 ? 0 : mem <= 4 ? 1 : 2);
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === "number") score = Math.min(score, cores <= 2 ? 0 : cores <= 4 ? 1 : 2);
  if (navigator.connection?.saveData) score = Math.min(score, 1);
  return ORDER[score];
}

export function lowerTier(a, b) {
  return ORDER[Math.min(ORDER.indexOf(a), ORDER.indexOf(b))];
}

// Times a small fixed piece of work (best of 2 runs). Measured on a fast desktop: ~7 ms; with the CPU 6x slower ~65 ms.
function benchMs() {
  let best = Infinity;
  for (let k = 0; k < 2; k++) {
    const t0 = performance.now();
    let x = 0;
    for (let i = 0; i < 150000; i++) x += Math.sqrt(i) * Math.sin(i);
    const dt = performance.now() - t0;
    if (x !== x) return Infinity; // never true; keeps the loop from being optimized away
    best = Math.min(best, dt);
  }
  return best;
}

// Runs the speed test once, a moment after the page has shown, and calls onResult("low" | "mid" | "high").
// Returns a cleanup function.
export function measureTier(onResult) {
  if (typeof window === "undefined" || forcedTier()) return () => {};
  const id = setTimeout(() => {
    const ms = benchMs();
    onResult(ms > 49 ? "low" : ms > 22 ? "mid" : "high");
  }, 300);
  return () => clearTimeout(id);
}

// The filler flowers are ~85% of a full bouquet (~16,000 SVG nodes, measured on the live /view page): that is what froze and crashed weak phones.
// So a slower tier shows fewer / cheaper fillers (the cheapest are kept first). The flowers, wrapper and ribbon are always complete.
const FILLER_NODES = { pinklily: 500, eucalyptus: 1000, carnation: 1400, babysbreath: 3800, lavender: 5600 }; // SVG nodes of each filler
const FILLER_BUDGET = { low: 3000, mid: 7000 }; // high = no limit

// fillers: true (all), an array of ids, or false. Returns the same kind of value, trimmed to the tier's budget.
export function limitFillers(fillers, tier) {
  const budget = FILLER_BUDGET[tier];
  if (budget === undefined) return fillers;
  const wanted = fillers === true ? Object.keys(FILLER_NODES) : Array.isArray(fillers) ? fillers : [];
  const cost = (id) => FILLER_NODES[id] ?? 1000;
  let used = 0;
  const keep = new Set();
  for (const id of [...wanted].sort((a, b) => cost(a) - cost(b))) {
    if (used + cost(id) <= budget) {
      used += cost(id);
      keep.add(id);
    }
  }
  return wanted.filter((id) => keep.has(id));
}
