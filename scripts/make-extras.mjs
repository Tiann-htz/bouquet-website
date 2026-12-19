// Turns the green-background animal images in public/extras into sticker-cut PNGs:
// green removed -> white die-cut border -> soft shadow -> resized.
// Usage: node scripts/make-extras.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "public", "extras");
const MAP = {
  teddy: "Kawaii Teddy Bear with Pink Heart.png",
  cat: "Kawaii Kitten Holding a Pink Heart.png",
  otter: "Kawaii Otter Holding a Pink Heart.png",
  bunny: "Kawaii Bunny Holding a Pink Heart.png",
  duckling: "Kawaii Duckling Holding a Pink Heart.png",
  corgi: "Kawaii Corgi Holding a Pink Heart.png",
  capybara: "Kawaii Capybara Holding a Pink Heart.png",
};
const OUT_SIZE = 640; // longest side of the final sticker
const BORDER = 26; // white border (px at full size, before resize)
const PAD = 70; // room around the character for border + shadow

const clamp01 = (v) => Math.max(0, Math.min(1, v));

async function processOne(id, file) {
  const { data, info } = await sharp(path.join(DIR, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  // 1) chroma key: how much greener than red/blue = how much background
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const green = g - Math.max(r, b);
    const a = 1 - clamp01((green - 50) / 90);
    data[i + 3] = Math.round(a * 255);
    if (green > 0) data[i + 1] = Math.max(r, b); // remove green spill on the edges
  }
  // 2) bounding box of what is left
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const subject = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: cw, height: ch })
    .extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const W = cw + PAD * 2, H = ch + PAD * 2;
  // 3) silhouette -> white border (dilate, then smooth the edge)
  const alpha = await sharp(subject).extractChannel("alpha").toBuffer();
  const grow = await sharp(alpha).threshold(40).dilate(BORDER).blur(3).threshold(128).toBuffer();
  const white = await sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
    .joinChannel(grow)
    .png()
    .toBuffer();
  // 4) soft shadow under the border
  const shadowAlpha = await sharp(grow).blur(9).linear(0.28, 0).toBuffer();
  const shadow = await sharp({ create: { width: W, height: H, channels: 3, background: "#5a2d3a" } })
    .joinChannel(shadowAlpha)
    .png()
    .toBuffer();
  // 5) stack: shadow (shifted down) < white border < character
  const stacked = await sharp({ create: { width: W, height: H + 14, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: shadow, left: 0, top: 14 },
      { input: white, left: 0, top: 0 },
      { input: subject, left: 0, top: 0 },
    ])
    .png()
    .toBuffer();
  const out = await sharp(stacked)
    .resize({ width: OUT_SIZE, height: OUT_SIZE, fit: "inside" })
    .png({ compressionLevel: 9 })
    .toBuffer();
  const dest = path.join(DIR, `${id}.png`);
  fs.writeFileSync(dest, out);
  const m = await sharp(out).metadata();
  console.log(`${id}.png  ${m.width}x${m.height}  ${(out.length / 1024).toFixed(0)} KB`);
}

for (const [id, file] of Object.entries(MAP)) await processOne(id, file);
