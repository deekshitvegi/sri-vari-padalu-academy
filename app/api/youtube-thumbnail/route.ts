/**
 * A YouTube video's thumbnail, fetched by the site so that visitors' browsers do not contact
 * YouTube before they choose to play something. Only fixed thumbnail names on YouTube's image host.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("id") ?? "";
  if (!/^[\w-]{11}$/.test(id)) return new Response("Not found", { status: 404 });
  // Large: the sharpest still that exists (not every video has maxresdefault). Small: a 320×180 still.
  const names = params.get("size") === "large" ? ["maxresdefault", "sddefault", "hqdefault"] : ["mqdefault"];
  for (const name of names) {
    const response = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`, { redirect: "error", signal: AbortSignal.timeout(8000) }).catch(() => null);
    if (response?.ok) return new Response(response.body, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400, s-maxage=604800" } });
  }
  return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=3600" } });
}
