import "server-only";
import { after } from "next/server";
import { SITE_URL } from "./seo";

/**
 * IndexNow key, proven by /public/<key>.txt containing this same value. The
 * file is served on every host (estateedit.org and us.estateedit.org).
 * See https://www.indexnow.org/documentation.
 */
export const INDEXNOW_KEY = "4f6ecba33ff20bebc3ea01c061ef0eaa";

/**
 * Push our own URLs to IndexNow (Bing, Yandex, Seznam, Naver…). One request
 * per host: IndexNow rejects a batch whose URLs don't all match its `host`,
 * so the apex and us.estateedit.org go separately.
 */
export async function submitToIndexNow(
  urls: string[],
): Promise<{ ok: boolean; results: { host: string; count: number; status: number }[] }> {
  const byHost = new Map<string, string[]>();
  for (const url of new Set(urls)) {
    const host = new URL(url).host;
    byHost.set(host, [...(byHost.get(host) ?? []), url]);
  }

  const results = await Promise.all(
    [...byHost].map(async ([host, urlList]) => {
      try {
        const res = await fetch("https://api.indexnow.org/indexnow", {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`, urlList }),
        });
        return { host, count: urlList.length, status: res.status };
      } catch {
        return { host, count: urlList.length, status: 0 };
      }
    }),
  );
  // 200 = accepted, 202 = accepted, key validation pending.
  return { ok: results.every((r) => r.status === 200 || r.status === 202), results };
}

/**
 * Tell IndexNow a listing changed (created, edited, sold, withdrawn), after the
 * response has been sent, so a seller's save never waits on it. Pass paths
 * ("/marketplace/<slug>") or absolute URLs; paths resolve to the apex.
 * Only runs in production so local testing doesn't ping search engines.
 */
export function pingIndexNow(pathsOrUrls: (string | null | undefined)[]): void {
  if (process.env.NODE_ENV !== "production") return;
  const urls = pathsOrUrls.filter((p): p is string => Boolean(p)).map((p) => (p.startsWith("http") ? p : `${SITE_URL}${p}`));
  if (!urls.length) return;
  after(async () => {
    const { ok, results } = await submitToIndexNow(urls);
    if (!ok) console.error("IndexNow ping failed:", JSON.stringify(results));
  });
}
