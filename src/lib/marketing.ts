/**
 * Marketing kit: per-listing social copy (TikTok/Reels, Instagram, Facebook
 * Marketplace, WhatsApp), written by `scripts/marketing-kit.ts` to
 * marketing/<slug>.md.
 *
 * Facts only: every line comes from a listing field. No urgency, no
 * superlatives, no "best price". A field that is missing is left out, never
 * guessed. Kept free of `@/` imports so it runs under plain Node.
 */
import {
  atArea,
  formatPrice,
  formatSpecs,
  homeNoun,
  offerPhrase,
  residenceFacts,
  residenceHeading,
  residenceImageAlt,
  type Residence,
} from "./residences.ts";
import { categoryByValue, formatListingPrice, listingImageAlt, listingPlaceLabel, resolvePlace, type SeoListing } from "./marketplace.ts";
import { shareUrl } from "./utm.ts";

export const SITE = "https://estateedit.org";
export const CHANNELS = ["tiktok", "instagram", "facebook", "whatsapp"] as const;
export type Channel = (typeof CHANNELS)[number];

/** Listing URL tagged for one channel (utm_campaign=marketing_kit). */
export function kitUrl(url: string, channel: Channel): string {
  return shareUrl(url, channel, { campaign: "marketing_kit" });
}

/** "#KiambuRoad" from "Kiambu Road"; null if nothing usable is left. */
export function hashtag(text: string): string | null {
  const tag = text
    .replace(/&/g, "and")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("");
  return tag ? `#${tag}` : null;
}

const tags = (xs: (string | null | false | undefined)[]) =>
  [...new Set(xs.filter((x): x is string => Boolean(x)).map(hashtag).filter((x): x is string => Boolean(x)))].slice(0, 5).join(" ");

const bullets = (xs: string[]) => xs.map((x) => `• ${x}`).join("\n");
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

/** Seller text, whitespace-normalised and cut at a word boundary. */
export function clip(text: string | null | undefined, max: number): string {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

export type Kit = {
  slug: string;
  heading: string;
  url: string;
  facts: string[];
  media: string[];
  tiktok: { hook: string; beats: string[]; caption: string };
  instagram: { caption: string; alt: string };
  facebook: { title: string; price: string; fields: [string, string][]; description: string };
  whatsapp: string;
};

/* -------------------------------------------------------------------------- */
/* Residences                                                                  */
/* -------------------------------------------------------------------------- */

export function residenceKit(r: Residence, phone: string): Kit {
  const url = `${SITE}/residences/${r.slug}`;
  const heading = residenceHeading(r);
  const price = `${formatPrice(r)}${r.priceNote ? `, ${r.priceNote}` : ""}`;
  const facts = [
    formatSpecs(r),
    ...residenceFacts(r),
    r.lease?.term,
    r.lease?.includes.length ? `Rent includes ${r.lease.includes.join(", ").toLowerCase()}` : undefined,
    r.tour ? "Full video tour on the listing page" : undefined,
  ].filter((x): x is string => Boolean(x));
  const unique = [...new Set(facts.map(cap))];
  const rental = r.status === "For rent" || r.alsoToLet;
  const hashtags = tags(["Nairobi", r.area, rental ? "Nairobi Rentals" : "Nairobi Homes", r.furnished && `Furnished ${r.propertyType}`, `${r.bedrooms} Bedroom`]);
  const media = r.tour
    ? [`Video tour: ${r.tour.fullVideoUrl ?? `https://www.youtube.com/watch?v=${r.tour.youtubeId}`}`, `Poster still: ${SITE}${r.tour.poster}`]
    : (r.images ?? []).slice(0, 10).map((img) => `${img.url.startsWith("http") ? img.url : SITE + img.url} (${img.alt})`);

  return {
    slug: r.slug,
    heading,
    url,
    facts: unique,
    media,
    tiktok: {
      hook: `${homeNoun(r)} ${offerPhrase(r).toLowerCase()} ${atArea(r.area)}`,
      beats: [price, ...unique.slice(0, 3), "WhatsApp us to book a viewing. Link in bio."],
      caption: `${heading}. ${price}. Book a viewing: link in bio. ${hashtags}`,
    },
    instagram: {
      caption: [`${heading}`, "", price, "", bullets(unique.slice(0, 5)), "", `Book a viewing: link in bio, or WhatsApp ${phone}.`, "", hashtags].join("\n"),
      alt: residenceImageAlt(r),
    },
    facebook: {
      title: clip(heading, 100),
      price: r.priceKes === undefined ? "Price on request (Facebook needs a number: message us instead of listing a price)" : formatPrice(r),
      fields: [
        ["Listing type", r.status === "For rent" ? "Property for rent" : r.alsoToLet ? "Property for sale (also to let)" : "Property for sale"],
        ["Property type", r.propertyType],
        ["Bedrooms", String(r.bedrooms)],
        ...(r.bathrooms !== undefined ? [["Bathrooms", String(r.bathrooms)] as [string, string]] : []),
        ...(r.floorAreaSqft ? [["Size", `${r.floorAreaSqft} sq ft`] as [string, string]] : []),
        ["Location", `${r.area}, Nairobi`],
        ...(r.furnished ? [["Furnished", "Yes"] as [string, string]] : []),
      ],
      description: [`${heading}. ${price}.`, "", bullets(unique), "", `Photos, details and viewings: ${kitUrl(url, "facebook")}`, `WhatsApp: ${phone}`].join("\n"),
    },
    whatsapp: [`*${heading}*`, price, "", bullets(unique.slice(0, 4)), "", `Details and viewings: ${kitUrl(url, "whatsapp")}`].join("\n"),
  };
}

/* -------------------------------------------------------------------------- */
/* Marketplace items                                                           */
/* -------------------------------------------------------------------------- */

const FB_CONDITION: Record<string, string> = {
  new: "New",
  excellent: "Used - like new",
  very_good: "Used - good",
  good: "Used - good",
  fair: "Used - fair",
};

export function listingKit(l: SeoListing & { images?: string[] }): Kit {
  const url = `${SITE}/marketplace/${l.slug}`;
  const title = l.title.replace(/\s+/g, " ").trim();
  const price = formatListingPrice(l.price, l.currency);
  const place = listingPlaceLabel(l);
  const condition = l.condition?.replace(/_/g, " ");
  const category = categoryByValue(l.category);
  const detail = clip(l.description, 280);
  const resolved = resolvePlace(l.location);
  const prep = /\b(Road|Avenue|Drive|Highway)$/.test(resolved?.area ?? "") ? "on" : "in";
  const heading = `${title} for sale ${prep} ${place}`;
  const facts = [price, condition && `Condition: ${condition}`, `Location: ${place}`, detail && `Seller's description: ${detail}`].filter(
    (x): x is string => Boolean(x),
  );
  const hashtags = tags([resolved?.city ?? "Kenya", resolved?.area, category && category.value !== "other" && `${category.noun} for sale`, `${resolved?.city ?? "Kenya"} Marketplace`]);
  const media = (l.images?.length ? l.images : [l.primary_image_url]).filter((x): x is string => Boolean(x)).slice(0, 10);

  return {
    slug: l.slug,
    heading,
    url,
    facts,
    media,
    tiktok: {
      hook: `${title}, ${price}`,
      beats: [condition ? `${cap(condition)} condition` : title, place, "WhatsApp the seller from the listing. Link in bio."],
      caption: `${heading}. ${price}. Link in bio to WhatsApp the seller. ${hashtags}`,
    },
    instagram: {
      caption: [heading, "", price, condition ? `Condition: ${condition}` : "", detail, "", "WhatsApp the seller from the listing: link in bio.", "", hashtags]
        .filter((x, i, a) => x !== "" || a[i - 1] !== "")
        .join("\n"),
      alt: listingImageAlt(l),
    },
    facebook: {
      title: clip(title, 100),
      price: String(Number(l.price)),
      fields: [
        ["Category", category?.label ?? "Other"],
        ...(l.condition ? [["Condition", FB_CONDITION[l.condition] ?? cap(condition!)] as [string, string]] : []),
        ["Location", place],
      ],
      description: [detail || title, "", `${price}. ${place}.`, `More photos and the seller's WhatsApp: ${kitUrl(url, "facebook")}`].join("\n"),
    },
    whatsapp: [`*${title}*`, price, condition ? `Condition: ${condition}` : "", place, "", `Photos and the seller's contact: ${kitUrl(url, "whatsapp")}`]
      .filter((x, i, a) => x !== "" || a[i - 1] !== "")
      .join("\n"),
  };
}

/* -------------------------------------------------------------------------- */
/* Markdown                                                                    */
/* -------------------------------------------------------------------------- */

const block = (s: string) => "```text\n" + s + "\n```";

export function kitMarkdown(k: Kit, generatedOn: string): string {
  return `# ${k.heading}

Listing: ${k.url}
Generated: ${generatedOn} from the live listing. Re-run \`npm run marketing\` after any change to price, status or details.

## Facts (everything below uses only these)

${bullets(k.facts)}

## Media to use

${k.media.length ? bullets(k.media) : "• No photos on the listing yet."}

## TikTok / Instagram Reels

Hook (on screen, first 2 seconds): **${k.tiktok.hook}**

On-screen text, one per shot:
${k.tiktok.beats.map((b, i) => `${i + 1}. ${b}`).join("\n")}

Caption:
${block(k.tiktok.caption)}

Link for your bio or link sticker (TikTok): ${kitUrl(k.url, "tiktok")}
Link for your bio or link sticker (Instagram): ${kitUrl(k.url, "instagram")}

## Instagram post

${block(k.instagram.caption)}

Alt text: ${k.instagram.alt}

## Facebook Marketplace

Title: ${k.facebook.title}
Price: ${k.facebook.price}
${k.facebook.fields.map(([f, v]) => `${f}: ${v}`).join("\n")}

Description:
${block(k.facebook.description)}

## WhatsApp (status, broadcast or groups)

${block(k.whatsapp)}

## Tagged links

${CHANNELS.map((c) => `• ${c}: ${kitUrl(k.url, c)}`).join("\n")}
`;
}
