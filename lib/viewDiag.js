// Tiny diagnostics for the gift page (/view and /view/[id]). It only shows something when something goes WRONG:
// a JS error, a promise error, the page freezing, the gift not showing after 12 s, or a previous visit that died.
// It is plain DOM on purpose (no React, no animation, text only, updated at most every 300 ms), so the toast itself
// cannot add lag, and it still shows when React crashed and removed the whole page.
// Tap the toast to hide it. Add ?diag=1 to a link to always see the stage trail (for testing).
const KEY = "viewDiag";
const S = { on: false, t0: 0, stage: "boot", trail: [], alerts: [], el: null, timer: 0, done: false, hidden: false, always: false };

const now = () => Math.round(performance.now());
const short = (s, n = 140) => String(s ?? "").slice(0, n);
const msg = (e) => short(e?.message || e?.reason?.message || e || "unknown");

function store(patch) {
  try {
    const cur = JSON.parse(localStorage.getItem(KEY) || "{}");
    localStorage.setItem(KEY, JSON.stringify({ ...cur, ...patch }));
  } catch {}
}

function draw() {
  S.timer = 0;
  if (S.hidden || (!S.alerts.length && !S.always)) return;
  const host = document.body || document.documentElement;
  if (!S.el) {
    const el = document.createElement("div");
    el.setAttribute("role", "status");
    el.style.cssText =
      "position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;max-height:45vh;overflow:auto;padding:10px 12px;border-radius:12px;" +
      "background:rgba(20,10,15,.94);color:#fff;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-word;";
    el.addEventListener("click", () => {
      S.hidden = true;
      el.remove();
    });
    S.el = el;
  }
  if (!S.el.isConnected) host.appendChild(S.el);
  const head = S.alerts.length ? "Gift page problem (tap to hide)" : "Gift page trail (tap to hide)";
  const trail = S.trail.slice(-6).join("  >  ");
  const dev = `${navigator.deviceMemory ? navigator.deviceMemory + "GB " : ""}${navigator.hardwareConcurrency || "?"} cores`;
  S.el.textContent = `${head}\n${S.alerts.slice(-6).join("\n")}${S.alerts.length ? "\n" : ""}stage: ${S.stage} (+${now()}ms)\ntrail: ${trail}\n${dev}\n${short(navigator.userAgent, 110)}`;
}

function schedule() {
  if (!S.timer) S.timer = setTimeout(draw, 300);
}

export function diagAlert(text) {
  if (typeof window === "undefined") return;
  const line = `+${now()}ms ${short(text, 200)}`;
  if (S.alerts[S.alerts.length - 1]?.slice(8) === line.slice(8)) return;
  S.alerts.push(line);
  if (S.alerts.length > 20) S.alerts.shift();
  S.hidden = false;
  store({ alert: short(text, 200) });
  schedule();
}

export function diagStage(name) {
  if (typeof window === "undefined") return;
  S.stage = name;
  S.trail.push(`${name}@${now()}`);
  store({ stage: name, t: Date.now() });
  if (S.always) schedule();
}

// The gift is on screen: nothing went wrong from here on.
export function diagDone() {
  if (typeof window === "undefined" || S.done) return;
  S.done = true;
  diagStage("gift-visible");
  store({ done: true });
}

export function installViewDiag() {
  if (typeof window === "undefined" || S.on) return;
  S.on = true;
  S.t0 = performance.now();
  try {
    S.always = new URLSearchParams(location.search).get("diag") === "1";
  } catch {}

  // a previous visit that never reached the gift and was not closed normally = the page was killed (out of memory, crash)
  try {
    const prev = JSON.parse(localStorage.getItem(KEY) || "null");
    if (prev && prev.done === false && !prev.left && Date.now() - (prev.t || 0) < 10 * 60 * 1000) {
      diagAlert(`last visit stopped at "${prev.stage}" and never showed the gift (browser may have killed the page)`);
    }
    localStorage.setItem(KEY, JSON.stringify({ done: false, left: false, stage: "boot", t: Date.now() }));
  } catch {}

  addEventListener("error", (e) => diagAlert(`error: ${msg(e.error || e)} ${e.filename ? "(" + short(e.filename.split("/").pop(), 40) + ":" + e.lineno + ")" : ""}`));
  addEventListener("unhandledrejection", (e) => diagAlert(`promise: ${msg(e)}`));
  addEventListener("pagehide", () => store({ left: true }));

  // freeze detector: a 500 ms timer that fires much later than 500 ms means the main thread was blocked
  let last = performance.now();
  document.addEventListener("visibilitychange", () => (last = performance.now()));
  const hb = setInterval(() => {
    const t = performance.now();
    const drift = t - last - 500;
    last = t;
    if (!document.hidden && drift > 1200) diagAlert(`page froze ~${Math.round(drift)}ms at "${S.stage}"`);
    if (t - S.t0 > 120000) clearInterval(hb);
  }, 500);
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (e.duration >= 1000) diagAlert(`long task ${Math.round(e.duration)}ms at "${S.stage}"`);
    }).observe({ entryTypes: ["longtask"] });
  } catch {}

  setTimeout(() => {
    if (!S.done) diagAlert(`gift still not showing after 12s, stuck at "${S.stage}"`);
  }, 12000);
  diagStage("boot");
}
