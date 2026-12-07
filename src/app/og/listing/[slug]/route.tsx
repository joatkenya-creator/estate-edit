import { getListingBySlug, getSoldListingBySlug } from "@/lib/queries";
import { formatListingPrice, listingPlaceLabel, type SeoListing } from "@/lib/marketplace";
import { photoDataUrl, shareCard } from "@/lib/og-card";

/** 1200x630 share card for a marketplace listing: its photo, title, price and place. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const active = await getListingBySlug(slug);
  const listing = active ?? (await getSoldListingBySlug(slug));
  if (!listing) return new Response("Not found", { status: 404 });

  const seo = listing as SeoListing;
  return shareCard({
    photo: await photoDataUrl(listing.primary_image_url, new URL(request.url).origin),
    title: listing.title.replace(/\s+/g, " ").trim(),
    price: formatListingPrice(listing.price, listing.currency),
    place: listingPlaceLabel(seo),
    badge: active ? "FOR SALE" : "SOLD",
  });
}
