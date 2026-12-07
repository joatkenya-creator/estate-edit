import { createPublicClient } from "@/lib/supabase/public";
import { categoryLabel, listingMetaDescription, listingPlaceLabel, type SeoListing } from "@/lib/marketplace";
import { siteUrlForRegion } from "@/lib/seo";
import { xmlEscape as x } from "@/lib/utils";

/**
 * Google Merchant Center product feed for marketplace listings, so they can
 * appear free in Google Shopping. Add it in Merchant Center as a scheduled
 * fetch: https://estateedit.org/feeds/google-merchant.xml (Kenya, KES) or
 * ?market=virginia (USD).
 *
 * Only active listings: a sold or withdrawn item drops out on the next fetch.
 * Every value comes from the listing row. An item without a price or a photo
 * is skipped and logged rather than sent with a gap Google would reject.
 * There is no brand or GTIN on a private seller's listing, so
 * identifier_exists is "no"; shipping is configured in the Merchant Center
 * account, not invented here.
 */
export const dynamic = "force-dynamic";

type Row = SeoListing & {
  primary_image_url: string | null;
  user_listing_images: { url: string; sort_order: number | null }[] | null;
};

export async function GET(request: Request) {
  const market = new URL(request.url).searchParams.get("market") === "virginia" ? "virginia" : "kenya";
  const origin = siteUrlForRegion(market);

  const { data, error } = await createPublicClient()
    .from("user_listings")
    .select("slug, title, description, price, currency, category, condition, location, primary_image_url, user_listing_images ( url, sort_order )")
    .eq("status", "active")
    .eq("currency", market === "virginia" ? "USD" : "KES")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Merchant feed query failed:", error.message);
    return new Response("Feed temporarily unavailable", { status: 503 });
  }

  const items: string[] = [];
  const skipped: string[] = [];
  for (const row of (data ?? []) as unknown as Row[]) {
    const price = Number(row.price);
    const missing = [!(price > 0) && "price", !row.primary_image_url && "image"].filter(Boolean);
    if (missing.length) {
      skipped.push(`${row.slug} (no ${missing.join(", no ")})`);
      continue;
    }
    const link = `${origin}/marketplace/${row.slug}`;
    const extra = [...(row.user_listing_images ?? [])]
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((i) => i.url)
      .filter((u) => u !== row.primary_image_url)
      .slice(0, 10);
    const description = (row.description?.replace(/\s+/g, " ").trim() || listingMetaDescription(row)).slice(0, 5000);

    items.push(
      [
        "<item>",
        `<g:id>${x(row.slug)}</g:id>`,
        `<g:title>${x(row.title.replace(/\s+/g, " ").trim().slice(0, 150))}</g:title>`,
        `<g:description>${x(description)}</g:description>`,
        `<g:link>${x(link)}</g:link>`,
        `<g:image_link>${x(row.primary_image_url!)}</g:image_link>`,
        ...extra.map((u) => `<g:additional_image_link>${x(u)}</g:additional_image_link>`),
        "<g:availability>in_stock</g:availability>",
        `<g:price>${price.toFixed(2)} ${x(row.currency || "KES")}</g:price>`,
        `<g:condition>${row.condition === "new" ? "new" : "used"}</g:condition>`,
        "<g:identifier_exists>no</g:identifier_exists>",
        `<g:product_type>${x(categoryLabel(row.category))}</g:product_type>`,
        `<g:custom_label_0>${x(listingPlaceLabel(row))}</g:custom_label_0>`,
        "</item>",
      ].join(""),
    );
  }
  if (skipped.length) console.warn(`Merchant feed (${market}): skipped ${skipped.length}: ${skipped.join("; ")}`);

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>The Estate Edit Marketplace</title>
<link>${origin}/marketplace</link>
<description>Items for sale by their owners on The Estate Edit Marketplace</description>
${items.join("\n")}
</channel>
</rss>
`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=900, s-maxage=900",
      "X-Feed-Items": String(items.length),
      "X-Feed-Skipped": String(skipped.length),
    },
  });
}
