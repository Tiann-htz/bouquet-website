// The Bouquet's own QR code design, drawn as an SVG string.
// The same function runs in the browser (the Send step and "Download QR") and on the server (the PNG that goes into the email),
// so the QR always looks the same everywhere.
//
// Look: round dots and rounded corner eyes in the rose theme colors, and a small round badge with the bouquet logo in the middle.
// The modules under the badge are left out. The error correction level is high (H), so the code still scans fine.
import QR from "qrcode/lib/core/qrcode.js";

const ROSE = "#be123c"; // rose-700
const DEEP = "#881337"; // rose-900 (dark enough for phone cameras to read)
const QUIET = 4; // empty border around the code, in modules

function makeMatrix(text) {
  // Highest level first (needed so the logo can cover some dots); a very long link falls back to lower levels.
  for (const level of ["H", "Q", "M", "L"]) {
    try {
      return QR.create(String(text), { errorCorrectionLevel: level }).modules;
    } catch {}
  }
  return null;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * @param {string} text what the QR opens (the bouquet link)
 * @param {{ logoHref?: string, px?: number, label?: string }} [opts] logoHref must be a data: URL (so it also works when the SVG is
 *   turned into a PNG); px is the size in pixels
 * @returns {string|null} an <svg> string, or null when the text cannot fit in a QR code
 */
export function qrSvg(text, { logoHref = "", px = 600, label = "QR code to open the bouquet" } = {}) {
  const m = makeMatrix(text);
  if (!m) return null;
  const n = m.size;
  const total = n + QUIET * 2;
  const mid = total / 2;
  const hasLogo = Boolean(logoHref);
  const R = n * 0.115; // radius of the logo badge, in modules (the badge covers only about 4% of the code)

  const inEye = (x, y) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);

  // data modules as round dots, all in one path
  const r = 0.47;
  let dots = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!m.get(y, x) || inEye(x, y)) continue;
      const cx = x + 0.5 + QUIET;
      const cy = y + 0.5 + QUIET;
      if (hasLogo && Math.hypot(cx - mid, cy - mid) < R + 1) continue;
      dots += `M${(cx - r).toFixed(2)} ${cy.toFixed(2)}a${r} ${r} 0 1 0 ${(r * 2).toFixed(2)} 0a${r} ${r} 0 1 0 ${(-r * 2).toFixed(2)} 0z`;
    }
  }

  // the three corner "eyes": rounded ring + rounded center
  const eye = (ox, oy) => {
    const x = ox + QUIET;
    const y = oy + QUIET;
    return (
      `<rect x="${x}" y="${y}" width="7" height="7" rx="2.2" fill="url(#bqg)"/>` +
      `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1.4" fill="#ffffff"/>` +
      `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="1.1" fill="url(#bqg)"/>`
    );
  };

  const logo = hasLogo
    ? `<circle cx="${mid}" cy="${mid}" r="${(R - 0.15).toFixed(2)}" fill="#ffffff" stroke="${ROSE}" stroke-width="0.3"/>` +
      `<clipPath id="bqc"><circle cx="${mid}" cy="${mid}" r="${(R * 0.96).toFixed(2)}"/></clipPath>` +
      `<image xlink:href="${logoHref}" href="${logoHref}" x="${(mid - R * 0.78).toFixed(2)}" y="${(mid - R * 0.78).toFixed(2)}" width="${(R * 1.56).toFixed(2)}" height="${(R * 1.56).toFixed(2)}" preserveAspectRatio="xMidYMid meet" clip-path="url(#bqc)"/>`
    : "";

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${total} ${total}" width="${px}" height="${px}" role="img" aria-label="${esc(label)}">` +
    `<defs><linearGradient id="bqg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${total}" y2="${total}"><stop offset="0" stop-color="${ROSE}"/><stop offset="1" stop-color="${DEEP}"/></linearGradient></defs>` +
    `<rect width="${total}" height="${total}" fill="#ffffff"/>` +
    `<path d="${dots}" fill="url(#bqg)"/>` +
    eye(0, 0) +
    eye(n - 7, 0) +
    eye(0, n - 7) +
    logo +
    `</svg>`
  );
}
