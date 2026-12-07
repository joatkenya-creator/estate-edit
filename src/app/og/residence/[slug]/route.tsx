import { coverImage, formatPrice, getResidence, homeNoun, offerPhrase } from "@/lib/residences";
import { photoDataUrl, shareCard } from "@/lib/og-card";

/** 1200x630 share card for a residence: its photo, what it is, the price and the area. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const r = getResidence((await params).slug);
  if (!r) return new Response("Not found", { status: 404 });

  // Satori needs JPEG/PNG: the tour poster, else the first gallery photo that is one.
  const photo = [r.tour?.poster, coverImage(r), ...(r.images ?? []).map((i) => i.url)].find((u) => u && /\.(jpe?g|png)$/i.test(u));
  return shareCard({
    photo: await photoDataUrl(photo, new URL(request.url).origin),
    title: homeNoun(r),
    price: formatPrice(r),
    place: `${r.area}, Nairobi`,
    badge: offerPhrase(r).toUpperCase(),
  });
}
