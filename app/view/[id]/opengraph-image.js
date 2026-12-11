import { get } from "@vercel/blob";
import { ogCardResponse } from "@/lib/ogCard";

// The preview image for a short link (/view/<id>): the sender's envelope + the recipient's name + a QR code.
// See lib/ogCard.js. The bouquet itself is never shown here.
export const alt = "A gift is waiting for you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }) {
  const { id } = await params;
  let data = null;
  if (/^[A-Za-z0-9_-]{8,32}$/.test(id)) {
    try {
      const result = await get(`bouquets/${id}.json`, { access: "public" });
      if (result && result.statusCode === 200) data = await new Response(result.stream).json();
    } catch {}
  }
  return ogCardResponse({ id: data ? id : null, to: data?.to, envelope: data?.envelope, envColor: data?.envColor });
}
