import { get } from "@vercel/blob";

export async function GET(_request, ctx) {
  const { id } = await ctx.params;
  if (!/^[A-Za-z0-9_-]{8,32}$/.test(id)) return Response.json({ error: "not_found" }, { status: 404 });

  try {
    const result = await get(`bouquets/${id}.json`, { access: "public" });
    if (!result || result.statusCode !== 200) return Response.json({ error: "not_found" }, { status: 404 });
    return new Response(result.stream, {
      headers: {
        "Content-Type": "application/json",
        // a saved bouquet never changes, so the CDN can keep it (fewer reads on the Blob store)
        "Cache-Control": "public, max-age=300, s-maxage=86400",
      },
    });
  } catch {
    return Response.json({ error: "read_failed" }, { status: 500 });
  }
}
