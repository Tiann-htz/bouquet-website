import { put } from "@vercel/blob";
import { randomBytes } from "node:crypto";

// A 60 second recording at low bitrate is about 200 KB, so this leaves room for a longer uploaded file too.
const MAX_BYTES = 600 * 1024;
const LIMIT = 10; // uploads per IP per minute (best effort: serverless instances do not share memory)
const hits = new Map();

function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t >= 60_000)) hits.delete(k);
  return recent.length > LIMIT;
}

// Detect the real format from the first bytes (never trust the header the client sent).
function detect(b) {
  if (b.length < 12) return null;
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return { ext: "webm", type: "audio/webm" };
  if (b[0] === 0x4f && b[1] === 0x67 && b[2] === 0x67 && b[3] === 0x53) return { ext: "ogg", type: "audio/ogg" };
  if (b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) return { ext: "m4a", type: "audio/mp4" };
  if ((b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) {
    return { ext: "mp3", type: "audio/mpeg" };
  }
  return null;
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return Response.json({ error: "too_many_requests" }, { status: 429 });

  const declared = Number(request.headers.get("content-length"));
  if (declared > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413 });

  let bytes;
  try {
    bytes = new Uint8Array(await request.arrayBuffer());
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  if (bytes.length > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413 });
  const kind = detect(bytes);
  if (!kind) return Response.json({ error: "bad_type" }, { status: 415 });

  try {
    const id = randomBytes(12).toString("base64url"); // 16 URL-safe characters, not guessable
    const blob = await put(`voice/${id}.${kind.ext}`, Buffer.from(bytes), {
      access: "public",
      contentType: kind.type,
      addRandomSuffix: false,
      allowOverwrite: false,
    });
    return Response.json({ url: blob.url }, { status: 201 });
  } catch {
    return Response.json({ error: "save_failed" }, { status: 500 });
  }
}
