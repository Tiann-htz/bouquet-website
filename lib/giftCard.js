// Draws the gift card on a canvas, so the saved image and the printed card are the same design.
// Layout: the name in script, the bouquet inside an arched window with a gold line, and a tear-off "ticket" with the QR.

export const CARD_THEMES = {
  ivory: { label: "Ivory", paper: "#fbf6ee", niche: "#f2d7da", ink: "#5b1a2e", gold: "#b0843f" },
  wine: { label: "Wine", paper: "#4a1426", niche: "#f5e1df", ink: "#f8e9dc", gold: "#d6ad6c" },
  sage: { label: "Sage", paper: "#d9e1d0", niche: "#f7f2e5", ink: "#2d402f", gold: "#8d7340" },
};

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const dataUrl = (url) =>
  fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(url);
      return r.blob();
    })
    .then(
      (blob) =>
        new Promise((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result);
          fr.onerror = reject;
          fr.readAsDataURL(blob);
        }),
    );

const svgImage = (svg) => loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);

// An SVG used as an image cannot load other files, so the filler / animal PNGs are put inside it first.
async function bouquetImage(svgEl) {
  const copy = svgEl.cloneNode(true);
  await Promise.all(
    [...copy.querySelectorAll("image")].map(async (el) => el.setAttribute("href", await dataUrl(el.getAttribute("href")))),
  );
  const [, , w, h] = copy.getAttribute("viewBox").split(" ").map(Number);
  copy.setAttribute("width", w * 4);
  copy.setAttribute("height", h * 4);
  return svgImage(new XMLSerializer().serializeToString(copy));
}

const family = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "serif";

// text centered at x, made smaller until it fits
function fitText(ctx, text, x, y, size, font, maxWidth) {
  let s = size;
  do {
    ctx.font = font(s);
    ctx.wordSpacing = `${Math.round(s * 0.09)}px`; // the script font's own space is too narrow ("ForAna")
    s -= 4;
  } while (ctx.measureText(text).width > maxWidth && s > 24);
  ctx.fillText(text, x, y);
}

function arch(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function paper(ctx, t, x, W, H) {
  ctx.fillStyle = t.paper;
  ctx.fillRect(x, 0, W, H);
  ctx.strokeStyle = t.gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 40, 40, W - 80, H - 80);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 54, 54, W - 108, H - 108);
}

// name on top + bouquet in the arch. x = left edge of the panel.
function drawFront(ctx, t, { x, W, top, archH, to, bouquet, fonts }) {
  const cx = x + W / 2;
  ctx.textAlign = "center";
  ctx.fillStyle = t.ink;
  fitText(ctx, "for", cx, top - 110, 46, (s) => `italic ${s}px ${fonts.serif}`, 300);
  fitText(ctx, to || "you", cx, top + 25, 150, (s) => `${s}px ${fonts.script}`, W - 220);
  const aw = 860;
  const ay = top + 75;
  arch(ctx, cx - aw / 2, ay, aw, archH);
  ctx.fillStyle = t.niche;
  ctx.fill();
  arch(ctx, cx - aw / 2 - 20, ay - 20, aw + 40, archH + 40);
  ctx.strokeStyle = t.gold;
  ctx.lineWidth = 3;
  ctx.stroke();

  const k = Math.min((aw - 40) / bouquet.width, (archH - 50) / bouquet.height);
  const bw = bouquet.width * k;
  const bh = bouquet.height * k;
  ctx.drawImage(bouquet, cx - bw / 2, ay + archH - bh - 15, bw, bh);
}

function drawQr(ctx, t, qr, x, y, size) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 18);
  ctx.fill();
  ctx.strokeStyle = t.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.drawImage(qr, x + 8, y + 8, size - 16, size - 16);
}

// One tall 4x6 picture (1200x1800): good for sending, saving to the gallery, or printing at a photo shop.
function drawSingle(ctx, t, parts) {
  const { from, qr, fonts, siteName } = parts;
  paper(ctx, t, 0, 1200, 1800);
  drawFront(ctx, t, { ...parts, x: 0, W: 1200, top: 215, archH: 1030 });

  // tear line with a notch on each side: the QR part reads like a ticket
  ctx.strokeStyle = t.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 14]);
  ctx.beginPath();
  ctx.moveTo(80, 1375);
  ctx.lineTo(1120, 1375);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [nx, a] of [[40, -Math.PI / 2], [1160, Math.PI / 2]]) {
    ctx.beginPath();
    ctx.arc(nx, 1375, 26, a, a + Math.PI);
    ctx.stroke();
  }

  drawQr(ctx, t, qr, 130, 1420, 300);
  ctx.fillStyle = t.ink;
  fitText(ctx, "Scan to open your gift", 780, 1500, 48, (s) => `italic ${s}px ${fonts.serif}`, 600);
  if (from) fitText(ctx, `From ${from}`, 780, 1625, 104, (s) => `${s}px ${fonts.script}`, 600);
  fitText(ctx, siteName, 780, 1710, 28, (s) => `${s}px ${fonts.serif}`, 600);
}

// Wallet / keychain size: two 54 x 86 mm sides (bank card size) joined on a fold line, drawn at 300 dpi on a 4x6 in sheet
// (1800x1200). Printed at actual size, cut on the corner marks, folded in the middle.
const CARD_W = 638;
const CARD_H = 1016;

function side(ctx, t, x, y) {
  ctx.fillStyle = t.paper;
  ctx.fillRect(x, y, CARD_W, CARD_H);
  ctx.strokeStyle = t.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 24, y + 24, CARD_W - 48, CARD_H - 48, 22);
  ctx.stroke();
  // where to punch the hole for a keychain
  ctx.beginPath();
  ctx.arc(x + CARD_W / 2, y + 68, 17, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWallet(ctx, t, { to, from, bouquet, qr, fonts, siteName }) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1800, 1200);
  const x = 900 - CARD_W;
  const y = (1200 - CARD_H) / 2;
  side(ctx, t, x, y); // back: QR
  side(ctx, t, 900, y); // front: bouquet
  ctx.textAlign = "center";

  const front = 900 + CARD_W / 2;
  ctx.fillStyle = t.ink;
  fitText(ctx, "for", front, y + 140, 34, (s) => `italic ${s}px ${fonts.serif}`, 200);
  fitText(ctx, to || "you", front, y + 235, 100, (s) => `${s}px ${fonts.script}`, CARD_W - 100);
  arch(ctx, front - 260, y + 275, 520, 680);
  ctx.fillStyle = t.niche;
  ctx.fill();
  const k = Math.min(500 / bouquet.width, 620 / bouquet.height);
  ctx.drawImage(bouquet, front - (bouquet.width * k) / 2, y + 940 - bouquet.height * k, bouquet.width * k, bouquet.height * k);

  const back = x + CARD_W / 2;
  drawQr(ctx, t, qr, back - 225, y + 210, 450); // 38 mm, easy to scan
  ctx.fillStyle = t.ink;
  fitText(ctx, "Scan to open your gift", back, y + 740, 40, (s) => `italic ${s}px ${fonts.serif}`, CARD_W - 90);
  if (from) fitText(ctx, `From ${from}`, back, y + 870, 78, (s) => `${s}px ${fonts.script}`, CARD_W - 100);
  fitText(ctx, siteName, back, y + 950, 22, (s) => `${s}px ${fonts.serif}`, CARD_W - 100);

  // fold line and cut marks, outside the card
  ctx.strokeStyle = "#555555";
  ctx.lineWidth = 2;
  const line = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  for (const cx of [x, 900 + CARD_W]) {
    line(cx, y - 60, cx, y - 14);
    line(cx, y + CARD_H + 14, cx, y + CARD_H + 60);
  }
  for (const cy of [y, y + CARD_H]) {
    line(x - 60, cy, x - 14, cy);
    line(900 + CARD_W + 14, cy, 900 + CARD_W + 60, cy);
  }
  ctx.setLineDash([8, 8]);
  line(900, y - 60, 900, y - 14);
  line(900, y + CARD_H + 14, 900, y + CARD_H + 60);
  ctx.setLineDash([]);
}
export async function makeGiftCard({ theme, svgEl, qrMarkup, to, from, siteName, wallet = false }) {
  const t = CARD_THEMES[theme] || CARD_THEMES.ivory;
  const fonts = { script: family("--font-letter"), serif: family("--font-display") };
  const words = `for you ${to} From ${from} Scan to open your gift ${siteName}`;
  await Promise.all([
    document.fonts.load(`100px ${fonts.script}`, words),
    document.fonts.load(`italic 48px ${fonts.serif}`, words),
    document.fonts.load(`48px ${fonts.serif}`, words),
  ]);
  const [bouquet, qr] = await Promise.all([bouquetImage(svgEl), svgImage(qrMarkup)]);

  const canvas = document.createElement("canvas");
  canvas.width = wallet ? 1800 : 1200;
  canvas.height = wallet ? 1200 : 1800;
  const ctx = canvas.getContext("2d");
  (wallet ? drawWallet : drawSingle)(ctx, t, { bouquet, qr, to, from, siteName, fonts });
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no image"))), "image/png"));
}
