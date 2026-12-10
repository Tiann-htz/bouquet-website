import { put } from "@vercel/blob";
import { randomBytes } from "node:crypto";
import { sanitizeBouquet } from "@/lib/sanitize";

const MAX_BODY_CHARS = 24 * 1024; // a bouquet is a few KB of text
const LIMIT = 10; // saves per IP per minute (best effort: serverless instances do not share memory)
const hits = new Map();

function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t >= 60_000)) hits.delete(k);
  return recent.length > LIMIT;
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return Response.json({ error: "too_many_requests" }, { status: 429 });

  let text;
  try {
    text = await request.text();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  if (text.length > MAX_BODY_CHARS) return Response.json({ error: "too_large" }, { status: 413 });

  let input;
  try {
    input = JSON.parse(text);
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const clean = sanitizeBouquet(input);
  if (!clean) return Response.json({ error: "bad_request" }, { status: 400 });

  try {
    const id = randomBytes(9).toString("base64url"); // 12 URL-safe characters, not guessable
    await put(`bouquets/${id}.json`, JSON.stringify(clean), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: false,
    });
    return Response.json({ id }, { status: 201 });
  } catch {
    return Response.json({ error: "save_failed" }, { status: 500 });
  }
}
