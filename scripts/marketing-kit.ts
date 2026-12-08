// Writes marketing/<slug>.md for every live listing: residences (static data)
// and active marketplace items (Supabase). Each file has TikTok/Reels,
// Instagram, Facebook Marketplace and WhatsApp copy plus UTM-tagged links.
//
//   npm run marketing
//
// Reads marketplace items with the public anon key, the same rows any visitor
// sees (RLS: active listings only). No seller names or phone numbers are read.
// The folder is regenerated from scratch each run, so sold items disappear.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getResidences, isUnavailable } from "../src/lib/residences.ts";
import { siteConfig } from "../src/lib/site.ts";
import { kitMarkdown, listingKit, residenceKit, type Kit } from "../src/lib/marketing.ts";

const OUT = "marketing";

type Row = {
  slug: string;
  title: string;
  description: string | null;
  price: number;
  currency: string;
  category: string;
  condition: string | null;
  location: string | null;
  primary_image_url: string | null;
  user_listing_images: { url: string; sort_order: number }[] | null;
};

async function activeListings(): Promise<Row[]> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY not set (run with --env-file=.env.local)");
  const select = "slug,title,description,price,currency,category,condition,location,primary_image_url,user_listing_images(url,sort_order)";
  const res = await fetch(`${base}/rest/v1/user_listings?select=${select}&status=eq.active&order=created_at.desc`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res.json() as Promise<Row[]>;
}

const kits: Kit[] = getResidences()
  .filter((r) => !isUnavailable(r))
  .map((r) => residenceKit(r, siteConfig.phone));

for (const row of await activeListings()) {
  const images = [...(row.user_listing_images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i) => i.url);
  kits.push(listingKit({ ...row, images: images.length ? images : undefined }));
}

mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith(".md")) rmSync(join(OUT, f));

const today = new Date().toISOString().slice(0, 10);
for (const k of kits) writeFileSync(join(OUT, `${k.slug}.md`), kitMarkdown(k, today));
writeFileSync(
  join(OUT, "README.md"),
  `# Marketing kit (${today})\n\nOne file per live listing. Regenerate with \`npm run marketing\`.\n\n${kits.map((k) => `- [${k.heading}](${k.slug}.md)`).join("\n")}\n`,
);
console.log(`Wrote ${kits.length} listing files to ${OUT}/`);
