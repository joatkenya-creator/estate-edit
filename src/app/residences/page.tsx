import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";
import { VideoEmbed } from "@/components/residences/video-embed";
import { TourVideo } from "@/components/residences/tour-video";
import { ResidenceBrowser } from "@/components/residences/residence-browser";
import { FeaturedResidenceCard } from "@/components/residences/residence-card";
import {
  areaHref,
  atArea,
  filmCompany,
  getFeaturedResidences,
  getResidences,
  isUnavailable,
  residencesIndexCopy,
  videoTours,
} from "@/lib/residences";
import { OG_IMAGE, SITE_URL, US_SITE_URL, breadcrumbJsonLd, buildOpenGraph, itemListJsonLd } from "@/lib/seo";

const PATH = "/residences";
// Title, H1, description and intro all come from the live listings, so they
// can't drift from what's actually for sale or to let. The root layout's
// template appends " · The Estate Edit" to the title.
const COPY = residencesIndexCopy();

// Kenya-only page (Nairobi homes): one canonical on the apex, no hreflang pair,
// same as the Nairobi furniture guide. Filtered views (?area=, ?company=, …)
// canonicalise here rather than competing as near-duplicate pages.
export const metadata: Metadata = {
  title: COPY.title,
  description: COPY.description,
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: buildOpenGraph({ title: COPY.title, description: COPY.description, path: PATH }),
  twitter: {
    card: "summary_large_image",
    title: COPY.title,
    description: COPY.description,
    images: [OG_IMAGE],
  },
};

// The listings read filters from the URL (useSearchParams), so render per
// request: a shared ?company=…&beds=4 link then arrives already filtered.
export const dynamic = "force-dynamic";

/**
 * Luxury residences for sale in Nairobi — a template with SAMPLE listings and
 * placeholder video tours (see src/lib/residences.ts).
 */
export default function ResidencesPage() {
  const residences = getResidences();
  // The hero features the first residence that has its own filmed tour.
  const featured = residences.find((r) => r.tour) ?? residences.find((r) => r.videoUrl);
  const spotlights = getFeaturedResidences();
  const areas = [...new Set(residences.filter((r) => !isUnavailable(r)).map((r) => r.area))];

  return (
    <main className="flex-1">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Residences" },
        ])}
      />
      <JsonLd data={itemListJsonLd("Residences in Nairobi", residences.map((r) => `/residences/${r.slug}`))} />

      {/* 1. Hero — PageHero's treatment, split into two columns for the video. */}
      <section className="relative isolate overflow-hidden gradient-navy">
        <div className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:36px_36px]" />
        <div className="pointer-events-none absolute -right-24 top-0 hidden size-[28rem] rounded-full bg-gold/10 blur-[120px] sm:block" />
        <div className="pointer-events-none absolute -left-24 bottom-0 hidden size-[24rem] rounded-full bg-crimson/10 blur-[120px] sm:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-36 sm:px-8 sm:pb-24 sm:pt-44 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-white/55">
              <Link href="/" className="transition-colors hover:text-gold">
                Home
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <span className="text-white/80">Residences</span>
            </nav>

            <p className="eyebrow mb-5">Luxury Residences</p>
            <h1 className="max-w-3xl font-display text-4xl font-light leading-[1.05] text-white text-balance sm:text-6xl">
              {COPY.title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 text-pretty sm:text-lg">
              {COPY.intro}
            </p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/60">
              {areas.map((a) => (
                <Link key={a} href={areaHref(a)} className="underline underline-offset-4 hover:text-gold">
                  Homes {atArea(a)}
                </Link>
              ))}
              <Link href={`${US_SITE_URL}/buying-in-nairobi-from-abroad`} className="underline underline-offset-4 hover:text-gold">
                Buying from abroad?
              </Link>
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Button asChild size="lg" className="group h-13 bg-gold px-8 text-base text-navy hover:bg-gold-soft">
                <a href="#listings">
                  View residences
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-13 border-white/30 bg-white/5 px-8 text-base text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/contact">Book a private viewing</Link>
              </Button>
            </div>
          </div>

          {featured?.tour ? (
            <div>
              <p className="eyebrow mb-3">Featured tour</p>
              <TourVideo tour={featured.tour} title={`${featured.name}: video tour`} className="[&>p]:text-white/60 [&_a]:text-white" />
              <Link href={`/residences/${featured.slug}`} className="mt-1 inline-block text-sm text-white underline underline-offset-4 hover:text-gold">
                {featured.name}
              </Link>
            </div>
          ) : (
            <VideoEmbed
              url={featured?.videoUrl}
              title={featured ? `${featured.name}: video tour` : "Featured tour"}
              className="mx-auto max-w-xs lg:mr-0"
            />
          )}
        </div>
      </section>

      {/* 2. Featured residence, then the full listings once there's more than one. */}
      {spotlights.length > 0 && (
        <section id={residences.length > 1 ? "featured" : "listings"} className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl space-y-10 px-5 sm:px-8">
            {spotlights.map((s) => (
              <FeaturedResidenceCard
                key={s.slug}
                residence={s}
                eyebrow={s.status === "For rent" ? "Featured residence · To rent" : s.alsoToLet ? "Featured residence · For sale or to let" : "Featured residence"}
              />
            ))}
          </div>
        </section>
      )}

      {/* Listings — filters, sort and page all live in the URL. */}
      {residences.length > 1 ? (
        <ResidenceBrowser items={residences} heading="Available residences" />
      ) : spotlights.length ? null : (
        <section id="listings" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-2xl px-5 text-center sm:px-8">
            <h2 className="font-display text-3xl font-light text-navy sm:text-4xl">New residences are being added</h2>
            <p className="mt-4 text-charcoal/75 text-pretty">
              In the meantime, see our new developments: every home type with its floor plan, room sizes and 3D
              animation.
            </p>
            <Button asChild size="lg" className="group mt-8 h-13 bg-navy px-8 text-base text-white hover:bg-navy-soft">
              <Link href="/developments">
                See new developments
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </section>
      )}

      {/* 3. On film */}
      <section className="gradient-navy py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-4">On film</p>
          <h2 className="max-w-2xl text-balance font-display text-3xl font-light text-white sm:text-4xl">
            Walk through before you visit
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70">
            Short tours of homes and stays from {filmCompany.name}. See more on their{" "}
            <a href={filmCompany.tiktok} target="_blank" rel="noopener noreferrer" className="text-white underline">
              TikTok
            </a>{" "}
            and{" "}
            <a href={filmCompany.instagram} target="_blank" rel="noopener noreferrer" className="text-white underline">
              Instagram
            </a>
            .
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {videoTours.map((tour) => (
              <VideoEmbed
                key={tour.title}
                url={tour.url}
                platform={tour.platform}
                title={tour.title}
                className="mx-auto max-w-xs sm:max-w-none"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Seller call to action */}
      <section className="bg-stone py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <h2 className="text-balance font-display text-3xl font-light text-navy sm:text-5xl">
            Selling a distinguished home?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-charcoal/75 text-pretty">
            We value, film and present your residence to a private network of qualified buyers,
            with complete discretion, from first conversation to handover.
          </p>
          <Button asChild size="lg" className="group mt-9 h-13 bg-navy px-8 text-base text-white hover:bg-navy-soft">
            <Link href="/contact">
              Book a consultation
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
