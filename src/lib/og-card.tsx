import "server-only";
import { ImageResponse } from "next/og";

/**
 * The 1200x630 share card used for WhatsApp, Facebook, Instagram, X and
 * LinkedIn previews: the listing's own photo on the left, what it is, the
 * price and the place on the right. PNG, because WhatsApp does not reliably
 * render WebP previews.
 */
export const OG_SIZE = { width: 1200, height: 630 };

/**
 * The photo as a JPEG data URL, or undefined (the card then renders text-only).
 * Satori cannot decode WebP, and most seller uploads are WebP, so Supabase
 * Storage photos go through its render endpoint, which returns JPEG when the
 * request does not accept WebP. Local files must already be JPEG or PNG.
 */
export async function photoDataUrl(src: string | null | undefined, origin: string): Promise<string | undefined> {
  if (!src) return undefined;
  const url = src.includes("/storage/v1/object/public/")
    ? `${src.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/")}?width=600&height=630&resize=cover`
    : new URL(src, origin).toString();
  try {
    const res = await fetch(url, { headers: { accept: "image/jpeg,image/png" } });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/image\/(jpeg|png)/.test(type)) return undefined;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return undefined;
  }
}

export function shareCard({
  photo,
  title,
  price,
  place,
  badge,
}: {
  photo?: string;
  title: string;
  price: string;
  place: string;
  /** e.g. "SOLD", "TO LET" — shown above the title. */
  badge?: string;
}) {
  const navy = "#002349";
  const gold = "#b68a4e";
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: navy, color: "white" }}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={photo} width={600} height={630} style={{ objectFit: "cover" }} />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "56px 56px 48px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            {badge && (
              <div
                style={{
                  display: "flex",
                  alignSelf: "flex-start",
                  background: badge === "SOLD" || badge === "LET" ? "#b3242b" : gold,
                  color: badge === "SOLD" || badge === "LET" ? "white" : navy,
                  fontSize: 24,
                  fontWeight: 700,
                  letterSpacing: 3,
                  padding: "8px 18px",
                  borderRadius: 999,
                  marginBottom: 28,
                }}
              >
                {badge}
              </div>
            )}
            <div style={{ display: "flex", fontSize: photo ? 44 : 60, lineHeight: 1.15, fontWeight: 600 }}>{title}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: photo ? 50 : 64, fontWeight: 700, color: gold }}>{price}</div>
            <div style={{ display: "flex", fontSize: 30, marginTop: 10, color: "rgba(255,255,255,0.8)" }}>{place}</div>
            <div style={{ display: "flex", fontSize: 22, marginTop: 28, color: "rgba(255,255,255,0.55)", letterSpacing: 2 }}>
              THE ESTATE EDIT · estateedit.org
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
