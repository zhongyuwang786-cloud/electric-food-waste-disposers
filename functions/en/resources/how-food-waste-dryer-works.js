// Exact static route for the curated English how-it-works article.
// This route takes precedence over the generic CMS route and bypasses D1 entirely.
export async function onRequestGet({ request, env }) {
  const assetUrl = new URL("/__static/how-food-waste-dryer-works/index.html?rev=tech-0254", request.url);
  const asset = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: "GET" }));
  if (!asset.ok) {
    return new Response("Static article asset unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" }
    });
  }
  const headers = new Headers(asset.headers);
  headers.set("Cache-Control", "no-store");
  headers.set("Content-Type", "text/html; charset=utf-8");
  return new Response(asset.body, { status: 200, headers });
}
