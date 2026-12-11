// The preview image that shows when a bouquet link is shared (Messenger, TikTok, WhatsApp, ...).
// It shows the envelope the sender picked, the recipient's name and a QR code. The bouquet is NOT shown, so it stays a surprise.
// Used by app/view/[id]/opengraph-image.js. Pure JavaScript, nothing here runs in the browser.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Envelope } from "@/components/Envelope";
import { svgString } from "@/lib/svgString";
import { qrSvg } from "@/lib/qrStyle";
import { ENVELOPES } from "@/lib/data";

export const OG_SIZE = { width: 1200, height: 630 };

const ROSE = "#be123c"; // rose-700
const DEEP = "#881337"; // rose-900
const FALLBACK_ORIGIN = "https://bouquetoflove.vercel.app";

const toUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

// The link the QR opens always points at the real site (same order as the email route).
function siteOrigin() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return FALLBACK_ORIGIN;
}

// The bouquet logo for the middle of the QR. Read from /public; if that file is not bundled with the function, fetch it
// from the site. If both fail, the QR is simply made without a logo.
async function logoDataUrl(origin) {
  try {
    const file = await readFile(path.join(process.cwd(), "public", "logo.png"));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {}
  try {
    const res = await fetch(`${origin}/logo.png`);
    if (res.ok) return `data:image/png;base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {}
  return "";
}

// The script font (Dancing Script, same as the handwritten title on the closed card). The file sits next to this one.
async function loadFont() {
  const file = await readFile(path.join(process.cwd(), "lib", "fonts", "DancingScript.ttf"));
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
}

// The closed envelope with its wax seal, drawn from the SAME parts as the /view envelope, on a soft ground shadow.
function envelopeSvg({ envelopeId, envColor }) {
  const def = ENVELOPES.find((e) => e.id === envelopeId) || ENVELOPES[0];
  const picked = typeof envColor === "string" && /^#[0-9a-f]{6}$/i.test(envColor) ? envColor : def.color;
  const color = def.id === "plain" ? picked : def.color;
  return svgString(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-176 -116 352 252">
      <ellipse cx="0" cy="126" rx="128" ry="9" fill="#5a1a30" opacity="0.18" />
      <Envelope color={color} seed={1} open={0} letter={0} id="ogenv" pattern={def.id !== "plain"} variant={def.id} />
    </svg>,
  );
}

// Only plain Latin letters are kept: the script font has no emoji or other alphabets, and they would show as empty boxes.
function cleanName(to) {
  const name = typeof to === "string" ? to.replace(/[^\u0020-\u024F]/g, "").replace(/\s+/g, " ").trim() : "";
  return name.slice(0, 40);
}

/**
 * @param {{ id?: string|null, to?: string, envelope?: string, envColor?: string }} card
 *   `id` is the saved bouquet id. Without it (bouquet not found) the card is generic and has no QR.
 */
export async function ogCardResponse({ id = null, to = "", envelope = "lavender", envColor = "" } = {}) {
  const name = cleanName(to);
  const origin = siteOrigin();
  const link = id ? `${origin}/view/${id}` : "";
  const qr = link ? qrSvg(link, { logoHref: await logoDataUrl(origin), px: 400 }) : null;
  const font = await loadFont();

  const envUri = toUri(envelopeSvg({ envelopeId: envelope, envColor }));
  const nameSize = name.length <= 9 ? 92 : name.length <= 16 ? 70 : 52;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          fontFamily: "Dancing",
          background: "linear-gradient(135deg, #fff1f5 0%, #ffd9e4 55%, #ffc2d4 100%)",
        }}
      >
        <div style={{ display: "flex", width: 700, alignItems: "center", justifyContent: "center", paddingLeft: 24 }}>
          <img src={envUri} width={640} height={458} alt="" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 500, paddingRight: 48 }}>
          <div style={{ display: "flex", fontSize: name ? 70 : 84, color: ROSE, lineHeight: 1.1, textAlign: "center" }}>
            {name ? "For you," : "A gift for you"}
          </div>
          {name && (
            <div style={{ display: "flex", maxWidth: 440, justifyContent: "center", fontSize: nameSize, color: DEEP, lineHeight: 1.1, textAlign: "center", marginTop: 4 }}>
              {name}
            </div>
          )}
          {qr && (
            <div style={{ display: "flex", marginTop: 30, padding: 12, background: "#ffffff", borderRadius: 26 }}>
              <img src={toUri(qr)} width={200} height={200} alt="" />
            </div>
          )}
          {qr && <div style={{ display: "flex", fontSize: 34, color: DEEP, marginTop: 12 }}>Scan to open your gift</div>}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [{ name: "Dancing", data: font, style: "normal", weight: 400 }],
      // A saved bouquet never changes, so its image can be kept for a long time. The generic card (bouquet not found yet) must not be.
      headers: { "Cache-Control": id ? "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400" : "public, max-age=60" },
    },
  );
}
