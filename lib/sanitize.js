// Cleans a bouquet before it is saved online. The endpoint is anonymous and the blob is public,
// so only known fields are kept, text is length-limited, and the recipient's email is never stored.
import { DEFAULT_BOUQUET, MAX_FLOWERS, MUSIC } from "@/lib/data";

const ID = /^[a-z0-9_-]{1,40}$/i;
const COLOR = /^[#a-z0-9(),.%\s-]{1,40}$/i; // hex, rgb(), hsl() or a color name; no quotes or tags

const pickId = (v, fallback) => (typeof v === "string" && ID.test(v) ? v : fallback);
const pickColor = (v, fallback = "") => (typeof v === "string" && COLOR.test(v) ? v : fallback);
const pickText = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");

// Photos must be our own uploads (/api/photo): a public Vercel Blob URL under photos/, nothing else.
const PHOTO_URL = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/photos\/[A-Za-z0-9_-]{8,40}\.jpg$/;
export const MAX_PHOTOS = 4;
// Same for the voice message (/api/voice): a public Blob URL under voice/ with one of the formats the route accepts.
const VOICE_URL = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/voice\/[A-Za-z0-9_-]{8,40}\.(webm|ogg|m4a|mp3)$/;

export function sanitizeBouquet(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const d = DEFAULT_BOUQUET;

  const flowers = (Array.isArray(input.flowers) ? input.flowers : [])
    .slice(0, MAX_FLOWERS)
    .map((f) => ({ type: pickId(f?.type, ""), color: pickColor(f?.color) }))
    .filter((f) => f.type && f.color);

  const clean = {
    flowers,
    wrapper: pickId(input.wrapper, d.wrapper),
    wrapperStyle: pickId(input.wrapperStyle, d.wrapperStyle),
    ribbon: pickColor(input.ribbon, d.ribbon),
    ribbonStyle: pickId(input.ribbonStyle, d.ribbonStyle),
    extra: pickId(input.extra, d.extra),
    hearts: input.hearts === true,
    letter: pickText(input.letter, 4000),
    to: pickText(input.to, 60),
    from: pickText(input.from, 60),
    card: pickId(input.card, d.card),
    music: MUSIC.some((m) => m.id === input.music) ? input.music : "none",
    background: pickId(input.background, d.background),
    bgColor: pickColor(input.bgColor),
    envelope: pickId(input.envelope, d.envelope),
    envColor: pickColor(input.envColor),
    photos: (Array.isArray(input.photos) ? input.photos : [])
      .filter((u) => typeof u === "string" && PHOTO_URL.test(u))
      .slice(0, MAX_PHOTOS),
    voice: typeof input.voice === "string" && VOICE_URL.test(input.voice) ? input.voice : "",
  };

  // old data has no fillers field (meaning "all"), so only keep it when it is a list
  if (Array.isArray(input.fillers)) {
    clean.fillers = input.fillers.slice(0, 20).filter((x) => typeof x === "string" && ID.test(x));
  }
  return clean;
}
