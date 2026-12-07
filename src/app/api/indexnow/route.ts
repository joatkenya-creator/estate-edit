import sitemap from "@/app/sitemap";
import { submitToIndexNow } from "@/lib/indexnow";
import { timingSafeEqual } from "@/lib/timing-safe";

/**
 * Submits sitemap URLs to IndexNow (Bing, Yandex and other participants).
 *
 *   POST /api/indexnow              every URL in the sitemap (after a bulk change)
 *   POST /api/indexnow?minutes=20   only URLs whose <lastmod> is in the last 20
 *                                   minutes: what the scheduled sweep calls
 *                                   (.github/workflows/indexnow.yml) to catch
 *                                   listings approved by the database's own
 *                                   moderation job, which the app never sees.
 *
 * Guarded by a shared secret (`wrangler secret put INDEXNOW_SECRET`) so it
 * can't be used to burn our submission quota.
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const secret = request.headers.get("x-indexnow-secret") ?? "";
  const expected = process.env.INDEXNOW_SECRET;
  if (!expected || !timingSafeEqual(secret, expected)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const minutes = Number(new URL(request.url).searchParams.get("minutes"));
  const since = minutes > 0 ? Date.now() - minutes * 60_000 : null;
  const entries = await sitemap();
  const urls = entries
    .filter((e) => since === null || (e.lastModified && new Date(e.lastModified).getTime() >= since))
    .map((e) => e.url);

  if (!urls.length) return Response.json({ submitted: 0, ok: true, results: [] });
  const result = await submitToIndexNow(urls);
  return Response.json({ submitted: urls.length, ...result }, { status: result.ok ? 200 : 502 });
}
