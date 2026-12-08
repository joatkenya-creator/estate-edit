import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { House, Warehouse, Users } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { CategoryGrid } from "@/components/sections/category-grid";
import { FeaturedAssets } from "@/components/sections/featured-assets";
import { CtaBand } from "@/components/sections/cta-band";
import { getRegion } from "@/lib/region.server";
import { areaSlug } from "@/lib/region";
import { regionContent, RESIDENCES_LIVE } from "@/lib/site";
import { SITE_URL, buildOpenGraph, breadcrumbJsonLd, itemListJsonLd, siteUrlForRegion } from "@/lib/seo";
import { ResidenceCard } from "@/components/residences/residence-card";
import {
  areaResidencesCopy,
  atArea,
  getResidences,
  isUnavailable,
  priceSummary,
  residenceAreaSlug,
  residenceCountLabel,
  type Residence,
} from "@/lib/residences";
import { JsonLd } from "@/components/seo/json-ld";
import { ListingCard } from "@/components/listings/listing-card";
import { getMarketplaceListings } from "@/lib/queries";
import { MARKETPLACE_CATEGORIES, areaSlugMatches } from "@/lib/marketplace";
import Link from "next/link";

// Region-specific area list, so it must render per request.
export const dynamic = "force-dynamic";

/**
 * Resolve the slug to an "Areas Served" locality for the current region, or
 * to a Nairobi neighbourhood with residences listed, e.g. Kileleshwa. Those
 * render on both hosts (like /residences) with the canonical on the apex, so
 * relative links from us.estateedit.org pages don't 404. Null = 404.
 */
async function resolveArea(slug: string) {
  const region = await getRegion();
  const served = regionContent[region].areasServed.find((a) => areaSlug(a) === slug);
  const homes = RESIDENCES_LIVE ? getResidences().filter((r) => residenceAreaSlug(r.area) === slug) : [];
  const area = served ?? homes[0]?.area;
  return area ? { region, area, served: Boolean(served), homes } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveArea(slug);
  if (!resolved) return { title: "Area not found" };

  const { region, area, served, homes } = resolved;
  if (!served) {
    const copy = areaResidencesCopy(area, homes);
    return {
      title: copy.title,
      description: copy.description,
      alternates: { canonical: `${SITE_URL}/areas/${slug}` },
      // Only sold or let homes left: keep the page for links, out of the index.
      robots: homes.some((r) => !isUnavailable(r)) ? undefined : { index: false, follow: true },
      openGraph: buildOpenGraph({ title: copy.title, description: copy.description, path: `/areas/${slug}` }),
    };
  }
  const place = region === "virginia" ? "Virginia" : "Nairobi";
  const title = `${area} Estate Sales & Liquidation`;
  const description = `Luxury estate sales, liquidation, and concierge transitions for families and businesses in ${area}, ${place}: discreet valuation, marketing, and sale.`;

  return {
    title,
    description,
    // Canonical only, no hreflang: each locality exists in ONE market (Karen
    // only on estateedit.org, McLean only on us.), so a cross-market alternate
    // points at a 404 — which is exactly what Ahrefs flagged (12 URLs).
    alternates: { canonical: `${siteUrlForRegion(region)}/areas/${slug}` },
    openGraph: buildOpenGraph({ title, description, path: `/areas/${slug}`, region }),
  };
}

const CATEGORIES = [
  {
    icon: House,
    title: "Estate Sales",
    description:
      "Full-service management and sale of luxury households, inherited estates, fine art, jewellery, and collector vehicles.",
  },
  {
    icon: Warehouse,
    title: "Commercial Liquidation",
    description:
      "Discreet, value-maximising disposal of business assets for closures, relocations, and fleet or warehouse reductions.",
  },
  {
    icon: Users,
    title: "Concierge Transition",
    description:
      "White-glove support for major life changes: downsizing, relocation, cleanouts, and complete property preparation.",
  },
];

export default async function AreaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolved = await resolveArea(slug);
  if (!resolved) notFound();

  const { region, area, served, homes } = resolved;
  const content = regionContent[region];

  if (!served) {
    const { title } = areaResidencesCopy(area, homes);
    const live = homes.filter((r) => !isUnavailable(r));
    return (
      <main className="flex-1">
        <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Residences", path: "/residences" }, { name: area }])} />
        <PageHero
          eyebrow="Residences"
          title={title}
          subtitle={[`${residenceCountLabel(live.length).replace(/^./, (c) => c.toUpperCase())} ${atArea(area)}, Nairobi.`, priceSummary(homes, false)].filter(Boolean).join(" ")}
          crumbs={[{ label: "Residences", href: "/residences" }, { label: area }]}
        />
        <AreaResidences area={area} homes={homes} />
        <AreaMarketplace area={area} slug={slug} />
      </main>
    );
  }

  return (
    <main className="flex-1">
      <JsonLd
        data={breadcrumbJsonLd(
          [{ name: "Home", path: "/" }, { name: "Areas Served" }, { name: area }],
          siteUrlForRegion(region),
        )}
      />
      <PageHero
        eyebrow="Areas Served"
        title={`Estate Sales & Liquidation in ${area}`}
        subtitle={`${content.lede} Serving families, executors, and businesses in ${area} and across ${content.serves}.`}
        crumbs={[{ label: "Areas Served" }, { label: area }]}
      />

      <CategoryGrid
        eyebrow="What We Handle"
        heading={`Our services in ${area}`}
        intro={`Every engagement in ${area} is catalogued, valued, and marketed to a private network of qualified buyers.`}
        items={CATEGORIES}
      />

      {homes.length > 0 && <AreaResidences area={area} homes={homes} />}
      <FeaturedAssets />
      <AreaMarketplace area={area} slug={slug} />
      <CtaBand
        title={`Ready to begin in ${area}?`}
        subtitle="Begin with a private, no-obligation consultation. Our concierge team responds within one business day."
      />
    </main>
  );
}

/** The area's residences, available ones first, plus the way back to all of them. */
function AreaResidences({ area, homes }: { area: string; homes: Residence[] }) {
  const sorted = [...homes].sort((a, b) => Number(isUnavailable(a)) - Number(isUnavailable(b)));
  return (
    <section className="bg-white py-20 sm:py-24">
      <JsonLd data={itemListJsonLd(`Residences ${atArea(area)}`, sorted.map((r) => `/residences/${r.slug}`))} />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="eyebrow mb-4">Residences</p>
        <h2 className="max-w-2xl text-balance font-display text-3xl font-light text-navy sm:text-4xl">
          Homes {atArea(area)}
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((r, i) => (
            <ResidenceCard key={r.slug} residence={r} preload={i === 0} />
          ))}
        </div>
        <Link href="/residences" className="mt-8 inline-block text-sm text-navy underline underline-offset-4 hover:text-gold">
          All residences in Nairobi
        </Link>
      </div>
    </section>
  );
}

/**
 * Marketplace items physically located in this area.
 *
 * An area page that only talks about services is a brochure; one that also
 * shows what is for sale here is a local search result. It also gives every
 * locality a genuine internal link into the marketplace listings and category
 * pages that mention it — the connection Google needs to associate
 * "<area>" with "<category> for sale".
 */
async function AreaMarketplace({ area, slug }: { area: string; slug: string }) {
  const region = await getRegion();
  const listings = (await getMarketplaceListings(region, "", "")).filter((l) =>
    areaSlugMatches(l.location, slug),
  );
  if (listings.length === 0) return null;

  const categories = MARKETPLACE_CATEGORIES.filter((c) =>
    listings.some((l) => l.category === c.value),
  );

  return (
    <section className="bg-stone py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="eyebrow mb-4">Marketplace</p>
        <h2 className="max-w-2xl text-balance font-display text-3xl font-light text-navy sm:text-4xl">
          Items for sale in {area} right now
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Listed by sellers in {area} and priced by them directly. Contact the seller to view or
          arrange collection.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.slice(0, 4).map((listing) => (
            <ListingCard key={listing.slug} listing={listing} />
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/marketplace/${c.slug}/${slug}`}
              className="rounded-full border border-navy/15 bg-white px-4 py-1.5 text-xs text-charcoal/70 transition-colors hover:border-navy hover:text-navy"
            >
              {c.noun} for sale in {area}
            </Link>
          ))}
          <Link
            href="/marketplace"
            className="rounded-full border border-navy/15 bg-white px-4 py-1.5 text-xs text-charcoal/70 transition-colors hover:border-navy hover:text-navy"
          >
            All marketplace listings
          </Link>
        </div>
      </div>
    </section>
  );
}
