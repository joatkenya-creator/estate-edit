// Run: node --experimental-strip-types src/lib/marketing.check.ts
//
// The marketing kit must only repeat listing facts: no invented price, no
// urgency words, and every link tagged for its channel.
import assert from "node:assert/strict";
import { getResidences } from "./residences.ts";
import { CHANNELS, clip, hashtag, kitMarkdown, kitUrl, listingKit, residenceKit } from "./marketing.ts";

assert.equal(hashtag("Kiambu Road"), "#KiambuRoad");
assert.equal(hashtag("Rugs & Carpets for sale"), "#RugsAndCarpetsForSale");
assert.equal(clip("a  b   c", 10), "a b c");
assert.equal(clip("one two three four", 9), "one two…");
assert.equal(
  kitUrl("https://estateedit.org/marketplace/x-1", "tiktok"),
  "https://estateedit.org/marketplace/x-1?utm_source=tiktok&utm_medium=social&utm_campaign=marketing_kit&utm_content=x-1",
);

const HYPE = /\b(hurry|limited|act now|don't miss|won't last|best price|cheapest|amazing|stunning|deal of)\b/i;

const item = listingKit({
  slug: "hp-elitebook-840-g8-x",
  title: "Hp  Elitebook 840 G8",
  description: "Refurbished Hp Elitebook 840 G8 Core i5 16gb ram | 256gb ssd 11th Gen",
  price: 48000,
  currency: "KES",
  category: "electronics",
  condition: "excellent",
  location: "Ongata Rongai",
  primary_image_url: "https://example.com/a.webp",
});
const md = kitMarkdown(item, "2026-12-08");
assert.ok(md.includes("KES 48,000"), "price missing");
assert.ok(md.includes("Ongata Rongai, Kajiado"), "place missing");
assert.ok(
  kitMarkdown(listingKit({ slug: "b", title: "Bed", price: 1, currency: "KES", location: "Ngong Road" }), "x").includes("Bed for sale on Ngong Road"),
  "roads take 'on'",
);
assert.ok(md.includes("Used - like new"), "Facebook condition not mapped");
assert.ok(!HYPE.test(md), "hype word in item kit");
for (const c of CHANNELS) assert.ok(md.includes(`utm_source=${c}`), `no ${c} link`);
assert.ok(!/KES \d/.test(md.replace(/KES 48,000/g, "")), "a price that isn't the listing's");

for (const r of getResidences()) {
  const k = kitMarkdown(residenceKit(r, "+254 142 378 150"), "2026-12-08");
  assert.ok(!HYPE.test(k), `hype word in ${r.slug}`);
  if (r.priceKes === undefined) {
    assert.ok(k.includes("Price on request") && !/KES \d/.test(k), `${r.slug}: invented a price`);
  } else {
    assert.ok(k.includes(r.priceKes.toLocaleString("en-KE")), `${r.slug}: price missing`);
  }
  if (!r.tour) assert.ok(!/video tour/i.test(k), `${r.slug}: mentions a tour it doesn't have`);
}

console.log("marketing.check.ts: OK");
