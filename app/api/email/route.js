import { readFile } from "node:fs/promises";
import path from "node:path";
import { get } from "@vercel/blob";
import { Resend } from "resend";
import sharp from "sharp";
import { qrSvg } from "@/lib/qrStyle";

const LIMIT = 5; // emails per IP per minute (best effort: serverless instances do not share memory)
const hits = new Map();

function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t >= 60_000)) hits.delete(k);
  return recent.length > LIMIT;
}

// One email per bouquet + recipient, so the same gift cannot be sent again and again (best effort, same caveat as above).
const sent = new Set();

const EMAIL_RE = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,255}\.[A-Za-z]{2,}$/;
const clean = (s, max) =>
  String(s ?? "")
    .replace(/[\u0000-\u001f\u007f<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The link is built here from our own site address, never taken from the request body (so this cannot be used to mail someone else's link).
function siteUrl(request) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.NODE_ENV !== "production") return new URL(request.url).origin;
  return null;
}

// The bouquet logo for the middle of the QR, as a data: URL. Read from /public; if that file is not bundled with the function,
// it is fetched from the site itself. If both fail, the QR is simply made without a logo.
async function logoDataUrl(base) {
  try {
    const file = await readFile(path.join(process.cwd(), "public", "logo.png"));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {}
  try {
    const res = await fetch(`${base}/logo.png`);
    if (res.ok) return `data:image/png;base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {}
  return "";
}

// The same QR design as the Send step, as a PNG. Returns null if anything goes wrong (the email is then sent without the QR).
async function qrPng(link, base) {
  try {
    const svg = qrSvg(link, { logoHref: await logoDataUrl(base), px: 600 });
    if (!svg) return null;
    return await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toBuffer();
  } catch {
    return null;
  }
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return Response.json({ error: "too_many_requests" }, { status: 429 });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return Response.json({ error: "not_configured" }, { status: 503 });
  const base = siteUrl(request);
  if (!base) return Response.json({ error: "not_configured" }, { status: 503 });

  let input;
  try {
    const text = await request.text();
    if (text.length > 2048) return Response.json({ error: "too_large" }, { status: 413 });
    input = JSON.parse(text);
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const id = typeof input?.id === "string" ? input.id : "";
  const email = typeof input?.email === "string" ? input.email.trim() : "";
  if (!/^[A-Za-z0-9_-]{8,32}$/.test(id) || !EMAIL_RE.test(email) || email.length > 254) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const to = clean(input.to, 40);
  const from = clean(input.from, 40);

  // Only a bouquet that really exists can be mailed.
  try {
    const found = await get(`bouquets/${id}.json`, { access: "public" });
    if (!found || found.statusCode !== 200) return Response.json({ error: "not_found" }, { status: 404 });
    await found.stream.cancel?.();
  } catch {
    return Response.json({ error: "read_failed" }, { status: 500 });
  }

  const key = `${id}:${email.toLowerCase()}`;
  if (sent.has(key)) return Response.json({ error: "already_sent" }, { status: 409 });

  const link = `${base}/view/${id}`;
  const subject = `A bouquet for you${from ? ` from ${from}` : ""}`;
  const qr = await qrPng(link, base);
  const html = `<!doctype html><html><body style="margin:0;background:#fff7f5;padding:24px;font-family:Georgia,serif;color:#4c0519">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px;text-align:center">
    <div style="font-size:40px">💐</div>
    <h1 style="font-size:24px;margin:12px 0">${to ? `Hi ${esc(to)},` : "Hi,"}</h1>
    <p style="font-size:16px;line-height:1.5;margin:0 0 24px">${from ? `${esc(from)} made` : "Someone made"} a bouquet and a letter just for you.</p>
    <a href="${esc(link)}" style="display:inline-block;background:#e11d48;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:999px;font-size:16px">Open your gift</a>
    ${qr ? `<p style="font-size:14px;color:#9f1239;margin:28px 0 12px">Or scan this QR code with your phone camera</p>
    <img src="cid:bouquet-qr" width="200" height="200" alt="QR code to open your gift" style="display:block;margin:0 auto;border-radius:16px;border:1px solid #fecdd3">` : ""}
    <p style="font-size:12px;color:#9f1239;margin:24px 0 0">Or copy this link:<br>${esc(link)}</p>
  </div></body></html>`;
  const text = `${to ? `Hi ${to},\n\n` : ""}${from ? `${from} made` : "Someone made"} a bouquet and a letter just for you.\n\nOpen your gift: ${link}${qr ? "\n\nYou can also scan the QR code in this email with your phone camera." : ""}`;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM || "The Bouquet <onboarding@resend.dev>",
      to: [email],
      subject,
      html,
      text,
      // inline picture (cid:bouquet-qr in the html above)
      ...(qr ? { attachments: [{ filename: "bouquet-qr.png", content: qr, contentType: "image/png", contentId: "bouquet-qr" }] } : {}),
    });
    if (error) return Response.json({ error: "send_failed" }, { status: 502 });
    sent.add(key);
    if (sent.size > 1000) sent.delete(sent.values().next().value);
    return Response.json({ ok: true }, { status: 200 });
  } catch {
    return Response.json({ error: "send_failed" }, { status: 502 });
  }
}
