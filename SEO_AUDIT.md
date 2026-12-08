# SEO Audit: The Estate Edit (estateedit.org)

Phase 1, read-only. Audited 7 December 2026 against the live site and the `main` branch (`f577741`).
Live HTML was fetched as a browser, as Googlebot and as `facebookexternalhit` / `WhatsApp`. JSON-LD was parsed from the rendered pages.

---

## 1. Where the data comes from

| Inventory | Source | Notes |
|---|---|---|
| **Residences** | Static TypeScript: `src/lib/residences.ts` (`residences[]`), companies in `src/lib/companies.ts` | Not in Supabase. A new residence means a code change and a deploy. Validated at build time (`validateListings`). |
| **Marketplace items** | Supabase `user_listings` (+ `user_listing_images`, `user_profiles`). Only `status = 'active'` is public (RLS). | Reads are cached: `src/lib/queries.ts` (`getListingBySlug`, `getMarketplaceListings`, `getListingSeoIndex`), 60 s, tag `listings`. Seller writes go through `src/app/actions/listings.ts`, which revalidates the tag. |
| **Collection** (curated assets) | Supabase `assets` (Payload CMS in `../estate-edit-cms`) | Out of scope here, but it is the only thing `/feed/facebook` covers today. |
| Categories | `MARKETPLACE_CATEGORIES` in `src/lib/marketplace.ts`, mirrored by the DB enum `asset_category` | **There is no electronics category.** The HP EliteBook and Samsung Galaxy are in `other`. |
| Places | `PLACES` recognition table in `src/lib/marketplace.ts` | Turns a seller's free-text location into "Area, City". |

**How SEO output is generated**

- Metadata: each route's `generateMetadata`. Helpers in `src/lib/seo.ts` (`buildOpenGraph`, `regionAlternates`, `clampTitle`/`clampDescription`) and `src/lib/marketplace.ts` (`listingSeoTitle`, `listingMetaDescription`, `listingImageAlt`, `categoryMetaTitle`). The root layout adds the title template `%s · The Estate Edit`.
- JSON-LD: builders in `src/lib/seo.ts` (`organizationJsonLd`, `websiteJsonLd`, `listingJsonLd`, `residenceJsonLd`, `companyJsonLd`, `breadcrumbJsonLd`, `itemListJsonLd`), rendered with `<JsonLd>`.
- Sitemap: `src/app/sitemap.ts` (one sitemap for both hosts, revalidated hourly). Robots: `src/app/robots.ts`.
- Region: middleware/host decides `kenya` (estateedit.org) vs `virginia` (us.estateedit.org). Residences, developers and guides are Kenya-only and canonical to the apex.
- Analytics: GA4 `G-T3WMR3MTQB`, plus Google Ads, Meta Pixel and Clarity, all in the root layout. `src/lib/analytics.ts` exposes `track()`.
- IndexNow: key file and `POST /api/indexnow` (secret-guarded, submits the whole sitemap). It is manual only.

**Limits of this audit:** the Supabase connector has no permission on project `czvrsproxqlpcnvbaltq`, so the database was not queried. Listing facts come from the live pages. Whether `supabase/listing-views.sql` has been run (it stops a page view from bumping `updated_at`, which is the sitemap lastmod) **could not be verified**.

---

## 2. Live inventory (as served on 7 Dec 2026)

| URL | What | Price | In sitemap | lastmod |
|---|---|---|---|---|
| `/residences/kings-apollo-tower-kileleshwa-3-bedroom-dsq` | 3-bed + DSQ, Kileleshwa, for sale **or to let**, Kings Developers | **None in data** ("Price on request") | ✅ | 2026-11-25 (= dateListed) |
| `/residences/fourways-junction-2-bedroom-kiambu-road` | Furnished 2-bed, Kiambu Road, **to let** | KES 110,000 / month | ✅ | 2026-11-17 (= dateListed) |
| `/marketplace/hp-elitebook-840-g8-mwt7aeas` | Laptop, category `other`, Ongata Rongai | KES 48,000 | ✅ | 2026-11-23 |
| `/marketplace/samsung-galaxy-a57-mwt732sp` | Phone, category `other`, Ongata Rongai | KES 56,500 | ✅ | 2026-11-23 |
| `/marketplace/treated-cyprus-wood-msykim3y` | 5/6 bed, furniture, Ngong Road | KES 30,000 | ✅ | 2026-08-22 |
| `/marketplace/treated-cyprus-wood-msyfd4pt` | Dining table + 6 chairs, furniture, Ngong Road | KES 58,000 | ✅ | 2026-08-22 |

**Data gaps you should know about before Phase 2 (I will not fill these in):**
- **Fourways Junction has no filmed tour in the data.** Only Kings Apollo has a `tour` (YouTube `Dnf2vgW3be4` plus a teaser). The brief says every residence has one. If a Fourways video exists, send me the link.
- **Kings Apollo has no price, size, bathroom count or rent** (there is a `TODO(kings)` in the data). Its Offer can't carry a price until Kings confirms one.
- **Kings Developers' projects.** The data has Kings Apollo (Kileleshwa) and Kings Lotus (Ongata Rongai, behind `DEVELOPMENTS_LIVE`, which is off in production). It has nothing in Ngong or Karen except the head office address on Karen Road. Their `areas` field says only "Ongata Rongai".
- **Ongata Rongai is mapped to city "Nairobi"** in `PLACES`. It is in Kajiado County. That error shows in the laptop and phone titles, H1s and JSON-LD, and puts them on `/marketplace/other/nairobi`.

---

## 3. Route-by-route findings

Legend: ✅ fine · ⚠️ weak · ❌ wrong or missing. "Alt" counts `<img>` tags with empty or missing alt on the live page.

### Home `/`
| | |
|---|---|
| Title | ✅ `Estate Sales & Liquidation, Nairobi \| The Estate Edit` |
| Description | ✅ 152 chars. Talks about the services and doesn't mention residences or the marketplace. |
| H1 | ⚠️ `Luxury Estates. Commercial Liquidations. Seamless Transitions.`, a slogan |
| Canonical / hreflang | ✅ self, en-KE / en-US / x-default |
| OG / Twitter | ✅ generic hero, 1200×630 |
| JSON-LD | ProfessionalService, WebSite (+SearchAction) |
| Alt | ⚠️ 2: header logo `/logo-mark.svg` (site-wide) and the hero photo |
| Indexable / sitemap | ✅ / ✅ (lastmod = time of fetch, every time) |
| Links | Out: 47. Marketplace teaser shows the 4 newest listings. **No residences section.** |

### Residences index `/residences`
| | |
|---|---|
| Title | ❌ `Luxury Homes for Sale in Nairobi · The Estate Edit`. One of the two homes is a rental, and neither area is named. |
| Description | ❌ **Confirmed:** "Luxury residences for sale in Karen, Runda, Muthaiga, Lavington, Kilimani and Westlands". The inventory is Kileleshwa (sale or let) and Kiambu Road (let). The hero paragraph repeats the same wrong list. |
| H1 | ❌ `Distinguished homes in Nairobi, presented like fine-art lots.` No search terms in it. |
| Canonical / hreflang | ✅ apex, no hreflang (Kenya-only). us.estateedit.org/residences returns 200 with a canonical to the apex, so the two hosts don't compete. |
| OG / Twitter | ⚠️ generic site hero, not a listing photo |
| JSON-LD | ⚠️ BreadcrumbList has a fake third crumb "Nairobi". **No ItemList.** |
| Alt | ❌ 5: logo plus **all four residence card images (`alt=""`)**. The cards hide the image link from screen readers on purpose, but that leaves Google Images nothing to use. |
| Indexable / sitemap | ✅ / ✅ (lastmod = time of fetch) |
| Links | Out: 39, to both residences and `/contact`. **No links to developer or area pages.** "On film" section embeds 4 Luxury Creations Instagram reels (third-party, not our inventory). |

### Residence detail `/residences/[slug]`
| | Kings Apollo | Fourways Junction |
|---|---|---|
| Title | ⚠️ 85 chars with suffix (`…for Sale or to Let · The Estate Edit`) | ⚠️ 89 chars, says "for Rent" (Kenyan searchers mostly type "to let" or "for rent"; both are fine) |
| Description | ✅ 154 chars, no price (none exists), no call to action | ⚠️ truncated with "…" (the source text is 157 chars), uses "KSh" not "KES" |
| H1 | ❌ `Three bedrooms, a view from every room, and the power stays on` | ❌ `A furnished two-bedroom made for the expat year in Nairobi` |
| Canonical | ✅ self (apex) | ✅ |
| hreflang | none (Kenya-only, correct) | none |
| OG | ⚠️ `og-view.jpg`, no width/height tags. No price or location on the image. | ❌ `living-room.webp`: WebP and 4:3, no dimensions. **WhatsApp previews may not render WebP reliably.** |
| Twitter | summary_large_image, same image | same |
| JSON-LD | RealEstateListing + VideoObject (subjectOf). Offer: **no price, no businessFunction; "also to let" not expressed.** Seller is The Estate Edit with **no link to the Kings Developers page.** | RealEstateListing. Offer: price 110000 KES, LeaseOut, `unitCode MON` ✅. No VideoObject (no tour). |
| Both | `numberOfRooms` is given the bedroom count (it means total rooms). `numberOfBedrooms` missing. `streetAddress` holds the area name. `seller` with `@id` has no `@type`. | |
| Alt | ✅ only the site logo. **Confirmed issue = the header logo.** On Kings Apollo the property itself appears only as a `<video poster>`, so there is no `<img>` of the unit on the page at all. | ✅ 15 gallery images with good alts |
| Indexable / sitemap | ✅ / ✅. lastmod = dateListed, not the last edit (the Kings Apollo copy changed after 25 Nov). | ✅ / ✅ |
| Contact | Call (tel), WhatsApp (prefilled with the name, **no URL**), "Ask about this home" form. **No GA4 events on any of them.** | Call + form only: **no WhatsApp button** (`whatsapp` flag unset). No GA4 events. |
| Links out | Developer panel → `/developers/kings-developers` ✅. Breadcrumb area → `/residences?area=kileleshwa`, a filtered URL that canonicalises away. "More in area" is empty (one listing per area). **No "similar homes" fallback.** | No developer. Same breadcrumb pattern. No similar homes. |

### Marketplace index `/marketplace`
| | |
|---|---|
| Title | ⚠️ `Marketplace: Furniture & Items for Sale in Kenya \| Estate Edit` |
| Description | ❌ "Furniture, fine art, jewellery, vehicles and collectables…". Live stock is 2 furniture + a laptop + a phone, and there is no art, jewellery or vehicles. |
| H1 | ❌ **Confirmed:** `Furniture & Curated Items for Sale in Kenya`, above a laptop and a phone |
| Canonical / hreflang | ✅ self, en-KE / en-US. `?q=` and `?category=` views are noindex ✅ |
| OG / Twitter | ⚠️ generic hero |
| JSON-LD | BreadcrumbList, ItemList (4 URLs) ✅ |
| Alt | ⚠️ 1: **the header logo only.** All listing cards have descriptive alts. **Confirmed issue = the logo** (`/logo-mark.svg`, `alt=""`). |
| Indexable / sitemap | ✅ / ✅ |
| Links | Category chips include 8 "primary" categories even when empty (they link to noindexed pages). Location links ✅. |

### Category `/marketplace/[category]` and category × place `/marketplace/[category]/[place]`
| | |
|---|---|
| Title | ✅ `Furniture for Sale in Kenya \| Estate Edit`. ❌ `Items for Sale in Kenya` for the electronics, because they are in `other`. |
| Description | ⚠️ boilerplate ("Browse 2 listings of items…Everything else currently offered…"), truncated with "…" |
| H1 | ✅ matches title, but "Items for Sale in Nairobi" is a weak query |
| Canonical | ✅ self. A neighbourhood that duplicates its city canonicalises to the city (e.g. ngong-road → nairobi) ✅ |
| hreflang | none (but the same route serves both hosts) |
| JSON-LD | BreadcrumbList, ItemList ✅ |
| Indexability | ✅ empty categories noindex (e.g. `/marketplace/vehicles`). ❌ **Unknown slugs are soft 404s**: `/marketplace/electronics` returns **200** with `noindex` and "Listing not found". It should return a 404 status. |
| Sitemap | ✅ only stocked combinations (furniture, other, furniture/nairobi, other/nairobi) |

### Marketplace item `/marketplace/[slug]`
| | |
|---|---|
| Title | ✅ mostly. `Treated Cyprus Wood 5/6 Bed for Sale in Ngong Road, Nairobi` (brand dropped to fit). ⚠️ "Hp Elitebook" (seller's casing). ⚠️ No key spec in the title (e.g. "Core i5 16GB"). ❌ Ongata Rongai labelled Nairobi. |
| Description | ⚠️ price ✅ and a real detail ✅, but the CTA is dropped when space runs out (laptop and phone have none). No "WhatsApp the seller". |
| H1 | ✅ one, same as the title |
| Canonical | ✅ self, on the market host derived from currency |
| OG / Twitter | ⚠️ the seller's raw photo. Laptop and phone images are **WebP**. Size declared as `1200×900` whatever the real size is. No price or location on the image itself (price is in og:title ✅). |
| JSON-LD | Product + Offer: price, KES, InStock, itemCondition, seller (Person), availableAtOrFrom, areaServed ✅. BreadcrumbList ✅. No rating or review ✅. Rich Results Test will warn about missing `shippingDetails` / `hasMerchantReturnPolicy` (warnings, not errors). Only add them if true. |
| Alt | ✅ descriptive (`Samsung Galaxy A57 (new) for sale in Ongata Rongai, Nairobi`). Only the logo is missing. |
| Contact | ✅ WhatsApp prefilled with item, price and URL. tel. GA4 `whatsapp_click` / `phone_click` / `seller_contact` / `listing_view`. Sticky mobile bar. No "Book a viewing". |
| Sold / withdrawn | ❌ **Not what you want.** The row stops being readable, so the page shows "This piece has been sold or removed" with **noindex** and no Product markup. That throws away any rankings. |
| Links | ✅ breadcrumb → category → city → place. 4 related listings. Category links. |
| Metadata delivery | ⚠️ Next 16 streams `<title>`, description, canonical and OG into `<body>` for browsers **and for Googlebot**. Google handles this. Bing, WhatsApp and Facebook get it in `<head>`. Lighthouse (as Chrome) scores the item page **SEO 92**, probably for this reason. Previews from TikTok and Telegram are not confirmed as covered. |

### Areas `/areas/[slug]`
| | |
|---|---|
| Exists for | Karen, Runda, Muthaiga, Lavington, Kilimani, Westlands (from `regionContent.kenya.areasServed`), plus 6 Virginia areas on us. |
| ❌ | **`/areas/kileleshwa` → 404** and there is no Kiambu Road page, though both hold live residences. |
| Title / H1 | `Karen Estate Sales & Liquidation` / `Estate Sales & Liquidation in Karen`. These are service pages. **They don't show residences**, only marketplace stock in the area. |
| JSON-LD | BreadcrumbList ("Areas Served" crumb has no URL). No ItemList. |
| Canonical | ✅ self, no hreflang (correct, single market) |
| Sitemap | ✅ (lastmod = time of fetch) |

### Developers `/developers`, `/developers/[slug]`
| | |
|---|---|
| Title | ✅ `Property Developers & Agencies in Nairobi` / ⚠️ `Kings Developers, Developer in Nairobi` |
| H1 | ⚠️ slogan on the index / ✅ company name on the profile |
| JSON-LD | BreadcrumbList / Organization + BreadcrumbList. No ItemList of their listings. |
| OG | generic hero |
| Alt | Kings Apollo card image `alt=""`, plus the logo |
| Links | Profile lists Kings Apollo ✅. Developments are hidden in production. Luxury Creations has no listings on the site. |
| Sitemap | ✅ (lastmod = time of fetch) |

### Guide `/guides/buying-wooden-furniture-in-nairobi`
✅ Title, 157-char description, H1, canonical, Article + BreadcrumbList, links into furniture pages. ⚠️ The OG image is the generic hero. lastmod = time of fetch.

### US mirror (us.estateedit.org)
- Home and marketplace have their own Virginia copy and hreflang pairs ✅. The **US marketplace is empty** (no USD listings) but still indexable. The Nairobi listings, which diaspora buyers want, don't appear there.
- `/residences` on us. returns 200 with canonical → apex ✅ (no competition).
- ❌ There is no "buying in Nairobi from abroad" content, no USD reference prices, and no explainer of the purchase process.

---

## 4. Site-wide checks

| Check | Result |
|---|---|
| **Sitemap coverage** | ✅ **Every live residence and marketplace item is in sitemap.xml.** |
| **Sitemap lastmod** | ✅ Listings use the real `updated_at`. ⚠️ Residences use `dateListed`, not the last edit. ❌ Static pages, `/residences`, `/developers`, developer profiles, guides and area pages report "now" on every fetch, which Google learns to ignore. ❓ The listing-views fix can't be confirmed (see §1). |
| Image / video sitemap | ❌ none. Images were removed because Next didn't escape `&` in `<image:loc>`. No video entry for the Kings Apollo tour. |
| robots.txt | ✅ sensible. Private and search URLs blocked. Sitemap declared. |
| Google Merchant feed | ❌ none for the marketplace. `/feed/facebook` is CSV of **Collection assets only**, always linked on the apex host, with UTM in the product link. |
| IndexNow | ⚠️ Key is live and the manual endpoint exists. **Not called on create, edit or sold.** The endpoint also submits every sitemap URL including `us.estateedit.org` ones under `host: estateedit.org`, which IndexNow is likely to reject. |
| Bing verification | ✅ `msvalidate.01` meta present |
| GA4 lead events | ✅ marketplace (WhatsApp, call, email, view). ❌ residences: none. |
| UTM | ✅ First-touch capture (`ee_utm` cookie) stored on leads. ❌ Share buttons don't tag their links, and there's no written convention. |
| Header logo | `alt=""` on every page (the brand name is next to it, so this is defensible, but it is the "missing alt" on every page). |

### Baseline performance (local Lighthouse 12, mobile emulation, 7 Dec 2026)

| Page | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Kings Apollo residence | 49 | 98 | 93 | 100 | 4.8 s | 0 | 2,290 ms |
| Fourways residence | 59 | 98 | 93 | 100 | 4.1 s | 0 | 1,000 ms |
| `/marketplace` | 47 | 91 | 93 | 100 | 7.1 s | 0 | 1,350 ms |
| HP EliteBook item | 44 | 96 | 93 | 92 | 8.2 s | 0 | 1,610 ms |

Layout shift is already zero. The problems are **main-thread blocking** (four third-party tags: GA4, Google Ads, Meta Pixel, Clarity) and slow LCP. PageSpeed Insights wasn't used because its anonymous daily quota was exhausted. The Phase 6 "after" run will use the same local setup. The Rich Results Test is not scripted, so Phase 6 will validate against schema.org and note the manual RRT URLs.

---

## 5. Fixes ranked by impact on sales

**Tier 1: listings people can find and act on**

1. **Residence H1s, titles and descriptions built from data.** Example: H1 `3-Bedroom Apartment with DSQ for Sale or to Let, Kileleshwa`, with a ≤60-char title and a ≤155-char description with price (or "price on request"), facts and a CTA. Keep the slogan as a subheading. *(Phase 2)*
2. **Residence contact: WhatsApp on every listing, prefilled with the name and URL, plus GA4 events on WhatsApp, call and viewing.** Today there are no residence leads in GA at all. *(Phase 3, tiny, could move into Phase 2)*
3. **Share images: a generated 1200×630 JPEG/PNG per listing with price and location**, used for og:image and twitter:image with correct dimensions. Removes the WebP risk on WhatsApp. *(Phase 2. Needs a check that `next/og` runs on the Cloudflare/OpenNext build. If it doesn't, the fallback is a resized JPEG through the image optimiser.)*
4. **Sold or let = keep the page live**: SoldOut in JSON-LD, a "Sold" banner, similar available items, still indexable, dropped from the feed. Today the page goes noindex. *(Phase 2, needs the listing query to also read `status = sold` rows, server-side only)*
5. **/residences and /marketplace copy derived from current inventory** (areas, sale vs let, categories in stock). Fixes the two confirmed mismatches and keeps them right as stock changes. *(Phase 4, but cheap enough to do early)*
6. **An electronics category.** Laptops and phones currently land on "Items for Sale in Kenya". Needs a DB enum migration (`asset_category` + `electronics`) and the two rows re-categorised. **Your call:** schema change on production.

**Tier 2: discovery channels**

7. **Google Merchant Center XML feed for marketplace items** (skip and log items with no price or image). *(Phase 3)*
8. **IndexNow on create, edit and sold**, per host. Fix the mixed-host submission. *(Phase 3)*
9. **Residence JSON-LD corrections:** `numberOfBedrooms`, separate Sell and LeaseOut offers for Kings Apollo (no invented price), developer linked as `@type: Organization` with its page URL, `streetAddress` removed. *(Phase 2)*
10. **Sitemap:** honest lastmod (drop it where we don't know it), image entries (escaped properly), a video entry for the Kings Apollo tour. *(Phase 3)*
11. **Fix Ongata Rongai → Kajiado** in `PLACES`. A small factual fix that changes two titles and moves them to the right place page. *(Phase 2)*
12. **Return a real 404 status for unknown marketplace slugs.** *(Phase 2)*

**Tier 3: landing pages and links**

13. **Area × type pages where stock exists**: e.g. "Apartments for sale or to let in Kileleshwa" and "Furnished apartments to let on Kiambu Road", with real `/areas` URLs replacing the `?area=` breadcrumb. Empty combinations noindex. *(Phase 4)*
14. **Internal links:** a residences block on the homepage, residence ↔ developer ↔ area, "similar homes" fallback on every residence. *(Phase 4)*
15. **US "Buying in Nairobi from abroad" page** with USD reference prices (clearly marked "for reference only"), remote viewing over the video tour, and the process. Hreflang and canonicals as now. *(Phase 4)*
16. **ItemList JSON-LD on /residences and developer profiles.** Remove the fake "Nairobi" breadcrumb. *(Phase 2/4)*

**Tier 4: quality**

17. **Third-party script loading** (TBT 1–2.3 s): load Clarity, Meta Pixel and Ads after interaction or idle. *(Phase 6)*
18. **LCP on the item page (8.2 s) and /marketplace (7.1 s)**: check the priority image and its `sizes`. *(Phase 6)*
19. **Metadata into `<head>` for all bots** (`htmlLimitedBots` in next.config). This covers TikTok and Telegram previews and Lighthouse's SEO check. *(Phase 2, one line, after reading the Next 16 docs in `node_modules/next/dist/docs/`)*
20. Header logo alt, and alt text on residence cards. *(Phase 2)*

**Needs input from you (blocking the truthful version of some fixes)**
- Kings Apollo: sale price and/or monthly rent, size, bathrooms. Until then: "Price on request".
- Fourways Junction: is there a filmed tour? Send the URL if so.
- Kings Developers: which Ngong and Karen projects are real, public and approved to show?
- OK to add an `electronics` category (production DB migration)?
- Sold items: OK to keep the seller's name visible on a sold page? The current code treats this as an open product decision.

---

## 6. Phase 2 status (listing-level SEO), branch `seo/listing-sales`

| # | Fix | Status |
|---|---|---|
| 1 | Residence title, H1, meta description, alt text generated from data | ✅ e.g. `3 Bedroom Apartment with DSQ for Sale or to Let, Kileleshwa` / `Furnished 2 Bedroom Apartment to Let, Kiambu Road \| The Estate Edit`. The marketing headline is now the subheading. Hand-written `seo` overrides removed. |
| 3 | 1200×630 share cards (photo + price + place) | ✅ `/og/listing/[slug]`, `/og/residence/[slug]`. WebP seller photos are fetched as JPEG through Supabase's render endpoint. ⚠️ Cards are ~850 KB PNG; test a WhatsApp share after deploy. |
| 4 | Sold = page stays live | ✅ marketplace: Sold banner, struck price, no contact or seller details, 8 similar items, `SoldOut`, indexable, share card says SOLD. Residences: new `Let` status, banner, SoldOut, "see available homes". ⚠️ Not tested against a real sold row (no database access). |
| 9 | Residence JSON-LD | ✅ Sell and/or LeaseOut offers (price only where it belongs), `numberOfBedrooms`, typed seller, developer linked via `mentions`, VideoObject kept |
| 11 | Ongata Rongai → Kajiado | ✅ `/marketplace/other/nairobi` is now empty (noindex), replaced by `/marketplace/other/kajiado` in the sitemap |
| 12 | Real 404 for unknown slugs | ❌ Not possible without removing the marketplace `loading.tsx` states: Next commits to 200 once a loading boundary streams, then injects `noindex` (documented as SEO-safe). Left as is. |
| 16 | /residences ItemList, fake breadcrumb removed | ✅ |
| 19 | Metadata in `<head>` for crawlers and preview bots | ✅ `htmlLimitedBots` covers Googlebot, Bing, WhatsApp, Facebook/Instagram, TikTok, Telegram, Lighthouse |
| 20 | Alt text | ✅ residence cards. Header logo left as `alt=""` **on purpose**: it sits inside a link next to the visible wordmark, so alt text would be read twice. Not a defect. |
| — | Marketplace meta descriptions | ✅ always end "WhatsApp the seller.", ≤155 chars, the seller's detail is shortened rather than dropped. Brand suffix now "The Estate Edit" (added only while the title stays ≤70 chars). |
| — | Vehicles | ✅ typed `Product` + `Car` (no specs invented) |

## 7. Phase 3 status (discovery channels) and launch checklist

**Built:** sitemap with true `lastmod` (listings and residences only) plus image and video entries; Google Merchant feed at `/feeds/google-merchant.xml` (`?market=virginia` for the US mirror, in USD); IndexNow pings on listing edit, sale, withdrawal and M-Pesa activation, plus a 15-minute sweep for listings approved by the database's moderation job; WhatsApp, Book a viewing and tap-to-call on every listing, each firing a GA4 event; UTM-tagged share links.

### Before deploying (in this order)
1. Apply `supabase/migrations/20261207000001_electronics_category.sql` (adds the `electronics` category).
2. Run `supabase/electronics-recategorise.sql` (moves the HP EliteBook and Samsung Galaxy A57 from "Other" to "Electronics"; undo is in the file).
3. `wrangler secret put INDEXNOW_SECRET` (any long random string), and add the same value as the GitHub repository secret `INDEXNOW_SECRET`.
4. Add "electronics" to the category options in the Payload CMS (`../estate-edit-cms`) if editors pick categories there.

### After deploying
**Google Search Console** (estateedit.org and us.estateedit.org as separate properties, or one Domain property):
- [ ] Verify ownership (DNS TXT record on Cloudflare).
- [ ] Submit `https://estateedit.org/sitemap.xml` (and the US one).
- [ ] URL Inspection → Request indexing for each residence and each live marketplace item.
- [ ] Run the Rich Results Test on one residence and one marketplace item.
- [ ] Watch Pages, Merchant listings and Video reports for errors over the following weeks.

**Bing Webmaster Tools:**
- [ ] Import the site from Search Console (fastest), or verify via DNS.
- [ ] Submit the sitemap. Confirm IndexNow shows submissions under "IndexNow" (key file `/4f6ecba33ff20bebc3ea01c061ef0eaa.txt`).
- [ ] Trigger one manual sweep: Actions → "IndexNow sweep" → Run workflow.

**Google Merchant Center** (free listings):
- [ ] Create the account, verify and claim estateedit.org.
- [ ] Set shipping and returns in account settings (for example "collection in person, Nairobi"); the feed does not carry these.
- [ ] Add a scheduled feed: `https://estateedit.org/feeds/google-merchant.xml`, country Kenya, language English, currency KES, fetched daily.
- [ ] Turn on free listings (Growth → Manage programs).
- [ ] Check Diagnostics. Skipped items (no price or no image) are listed in the Worker logs and counted in the `X-Feed-Skipped` response header.

### UTM conventions for shares
Built by `shareUrl()` in `src/lib/utm.ts`; the first touch is kept in the `ee_utm` cookie and sent with leads.

| Param | Values |
|---|---|
| `utm_source` | `whatsapp`, `facebook`, `instagram`, `tiktok`, `x`, `copy` |
| `utm_medium` | `social` (organic posts and shares), `paid_social` (boosted posts, ads) |
| `utm_campaign` | `listing_share` (share buttons), `marketing_kit` (posts made from Phase 5 copy) |
| `utm_content` | the listing slug |

Example: `https://estateedit.org/marketplace/hp-elitebook-840-g8-mwt7aeas?utm_source=tiktok&utm_medium=social&utm_campaign=marketing_kit&utm_content=hp-elitebook-840-g8-mwt7aeas`

### GA4 events (G-T3WMR3MTQB)
`listing_view`, `whatsapp_click`, `phone_click`, `viewing_click`, `enquiry_click`, `seller_contact` (any of the contact taps, with `method`), `listing_share` (with `method`). Each carries `listing_type`, `listing_slug`, `listing_title`, `location` and, where a price exists, `value` and `currency`. In GA4, mark `seller_contact` as a key event.

## 8. Phase 4 status (landing pages and internal links)

| Page | Title / H1 (from the data) | Indexed |
|---|---|---|
| `/areas/kileleshwa` | Apartments for Sale or to Let in Kileleshwa | yes, while a home there is available |
| `/areas/kiambu-road` | Furnished Apartments to Let on Kiambu Road | yes, as above |
| `/residences` | Apartments for Sale and to Let in Nairobi | yes |
| `/marketplace` | Furniture & Items for Sale in Kenya (becomes "Furniture & Electronics" once the recategorise script runs) | yes; the empty US marketplace is now noindex |
| `us.estateedit.org/buying-in-nairobi-from-abroad` | Buying or Renting a Home in Nairobi from Abroad | yes, en-US + x-default; apex copy canonicalises to it |

- Area pages exist only where a residence is listed. When everything in an area is sold or let, the page drops out of the sitemap and goes noindex. Marketplace area × category pages already existed (`/marketplace/<category>/<place>`).
- Copy helpers: `residencesIndexCopy`, `areaResidencesCopy`, `groupNoun` and `priceSummary` in `src/lib/residences.ts`, and `stockedNouns` in `src/lib/marketplace.ts`. They are covered by the check scripts. Nothing names an area, offer or category that has no stock.
- Internal links: a homepage residences band (homes and area pages), residence breadcrumbs to the area page, /residences to area pages and the from-abroad guide, ItemList on area and developer pages. Marketplace category chips show stocked categories only.
- USD figures on the from-abroad page come from the same open.er-api.com feed as `src/lib/currency.ts`, cached for a day. If the feed is down, the USD column is hidden.

## 9. Phase 5 status (marketing kit)

- `npm run marketing` writes `marketing/<slug>.md` per live listing (6 today: 2 residences, 4 marketplace items) plus `marketing/README.md`. The folder is gitignored: regenerate it after any price, status or detail change, and sold or let items drop out on the next run.
- Builders live in `src/lib/marketing.ts`; `src/lib/marketing.check.ts` fails if a kit names a price the listing doesn't have, mentions a tour it doesn't have, or uses hype words (hurry, limited, best price…).
- Each file lists the facts it was built from, the media to use (tour video or photo URLs), and one tagged link per channel. GA4 will show these visits as `utm_campaign=marketing_kit`, separate from share-button traffic (`listing_share`).
- Marketplace posts send buyers to the listing to WhatsApp the seller. Residence posts carry the office WhatsApp number.
- Notes for posting: TikTok captions can't hold clickable links, so use the bio or link sticker URL. Marketplace photos are WebP; Instagram's app may need them saved as JPEG first. Facebook Marketplace needs a numeric price, so Kings Apollo ("Price on request") should be posted as a regular Facebook post, not a Marketplace listing.

## 10. Phase 6 status (Core Web Vitals), 8 Dec 2026

### What changed
- **Third-party tags after load:** gtag.js, Clarity and the Meta Pixel load after the load event, where gtag.js used to start at about 250 ms. The `gtag()` queue is still set up at hydration, so early GA4 events (`listing_view`) are queued, not lost. Google Ads now rides on the GA4 gtag.js instead of downloading a second copy.
- **Header auth:** the Supabase client (~47 KB, ~39 KB unused) is imported after load, and the session is read from the cookie. That removes a request to Supabase Auth on every page view.
- **LCP images:** area pages preload the first residence photo (it was `loading="lazy"` while being the LCP). `priority` changed to `preload` (deprecated in Next 16).
- **Residence pages:** `residences/loading.tsx` removed. The data is static, so the skeleton only made the real content stream in behind a swap.
- **Production images:** `wrangler.jsonc` now has the Cloudflare Images binding. Without it OpenNext serves `/_next/image` as the *original* file, so phones were downloading full-size seller photos. This is the most likely cause of the 8.2 s LCP on the live item page in §4, and it only takes effect on deploy. Free plan: 5,000 unique transformations a month.
- **Bugs found:** the CSP blocked Clarity's script, so Clarity recorded nothing. It is now allowed, together with GA4's regional collection hosts. The new WhatsApp buttons (white on green-600) failed contrast and moved to green-700.

### Scores (local Lighthouse 12, mobile emulation, `next start`)
This machine's CPU benchmark swung from 150 to 1,173 between runs (other apps competing), so TBT from a single run is unreliable. The table below is the **median of 3 runs per page**, with old (commit 4aeeabf) and new builds served side by side and run alternately.

| Page | Perf before → after | LCP before → after | TBT before → after | CLS | SEO |
|---|---|---|---|---|---|
| Kings Apollo residence | 53 → 52 | 5.7 s → 5.2 s | 5,899 → 3,311 ms | 0 | 100 |
| Fourways residence | 52 → 60 | 5.0 s → 3.7 s | 2,820 → 2,829 ms | 0 | 100 |
| `/marketplace` | 58 → 54 | 4.9 s → 4.7 s | 2,478 → 3,991 ms | 0 | 100 |
| HP EliteBook item | 52 → 58 | 4.6 s → 4.2 s | 2,388 → 1,898 ms | 0 | 100 |
| `/areas/kileleshwa` | 55 → 59 | 4.7 s → 4.3 s | 2,171 → 1,378 ms | 0 | 100 |

- LCP improved on all five pages. TBT is mixed: what is left is React hydrating the page itself, and that varies with the machine's load.
- **Accessibility:** Kings Apollo went 96 → 100 after the contrast fix. `/marketplace` stays at 91 because of pre-existing issues: header wordmark contrast over the hero, heading order in the cards, and footer links distinguished by colour only.
- **Best Practices:** 93 → 79. The CSP error is gone, but Clarity now loads and sets third-party cookies (CLID, MUID, the c.bing.com sync). That is the cost of Clarity working, and it does not affect ranking. To get the score back, turn off cookie sync in Clarity's settings.
- The local server resizes images with sharp, so local LCP does not show the Cloudflare Images gain. **Re-measure on production with PageSpeed Insights after deploy:** that is the number that matters (field data comes from Chrome UX Report after ~28 days).

### Structured data
Google's Rich Results Test cannot reach localhost. Every JSON-LD block on 12 pages (2 residences, /residences, /marketplace, 3 items, a category page, 2 area pages, the developer profile and the from-abroad page) was parsed and checked for the fields Google requires: Product/Offer price, currency, availability and image; RealEstateListing; VideoObject; BreadcrumbList; ItemList; Article. **All pass, with no aggregateRating or review anywhere.** After deploy, run https://search.google.com/test/rich-results on one residence and one item URL.

### Notes
- `NEXT_PUBLIC_GOOGLE_ADS_ID` and `NEXT_PUBLIC_META_PIXEL_ID` are empty in `.env.local`. If production is built from this machine, Ads remarketing and the Pixel are off on the live site.
