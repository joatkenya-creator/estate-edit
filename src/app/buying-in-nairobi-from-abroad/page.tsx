import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { ResidenceCard } from "@/components/residences/residence-card";
import { KES_RATES_URL } from "@/lib/currency";
import { siteConfig } from "@/lib/site";
import { US_SITE_URL, breadcrumbJsonLd, buildOpenGraph } from "@/lib/seo";
import { formatPrice, getResidences, isUnavailable, residenceHeading } from "@/lib/residences";

const PATH = "/buying-in-nairobi-from-abroad";
const URL_US = `${US_SITE_URL}${PATH}`;
const TITLE = "Buying or Renting a Home in Nairobi from Abroad";
const DESCRIPTION =
  "Buying or renting in Nairobi from the US: viewing from abroad, what non-citizens can own, 4% stamp duty, using an advocate, and reference prices in USD.";

// Written for buyers outside Kenya, so it lives on us.estateedit.org. The
// apex serves the same page with its canonical pointing here; there is no
// Kenyan equivalent, so the hreflang set is this URL for en-US and x-default.
export const metadata: Metadata = {
  title: { absolute: "Buying a Home in Nairobi from Abroad | The Estate Edit" },
  description: DESCRIPTION,
  alternates: { canonical: URL_US, languages: { "en-US": URL_US, "x-default": URL_US } },
  openGraph: buildOpenGraph({ title: TITLE, description: DESCRIPTION, path: PATH, type: "article", region: "virginia" }),
};

/** Today's KES per USD, for reference only. Cached for a day; null if the rates feed is down. */
async function kesPerUsd(): Promise<{ rate: number; date: string } | null> {
  try {
    const res = await fetch(KES_RATES_URL, { next: { revalidate: 86_400 } });
    const data = (await res.json()) as { rates?: { USD?: number }; time_last_update_utc?: string };
    const usd = data.rates?.USD;
    if (!usd) return null;
    const date = new Date(data.time_last_update_utc ?? Date.now()).toLocaleDateString("en-KE", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    });
    return { rate: 1 / usd, date };
  } catch {
    return null;
  }
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default async function BuyingFromAbroadPage() {
  const homes = getResidences().filter((r) => !isUnavailable(r));
  const fx = await kesPerUsd();

  return (
    <main className="flex-1">
      <JsonLd
        data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Residences", path: "/residences" }, { name: "Buying from abroad" }], US_SITE_URL)}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITLE,
          description: DESCRIPTION,
          mainEntityOfPage: URL_US,
          author: { "@type": "Organization", name: siteConfig.name },
          publisher: { "@type": "Organization", name: siteConfig.name },
        }}
      />

      <PageHero
        eyebrow="From abroad"
        title={TITLE}
        subtitle="For Kenyans in the diaspora and anyone moving to Nairobi: how to look at a home from abroad, what you can own, what it costs to transfer, and who should handle the money."
        crumbs={[{ label: "Residences", href: "/residences" }, { label: "Buying from abroad" }]}
      />

      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="space-y-10 text-[0.95rem] leading-relaxed text-charcoal/80">
          {homes.length > 0 && (
            <section>
              <h2 className="font-display text-2xl text-navy">What&apos;s available now, in USD</h2>
              <p className="mt-3">
                Prices are set and paid in Kenya shillings (KES). The US dollar figures are{" "}
                <strong>for reference only</strong>
                {fx ? `, at KES ${fx.rate.toFixed(2)} to the dollar (rate of ${fx.date})` : ""}. The rate on the
                day you pay is what counts.
              </p>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-navy">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Home</th>
                      <th className="py-2 pr-4 font-medium">Price</th>
                      {fx && <th className="py-2 font-medium">About, in USD</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {homes.map((r) => (
                      <tr key={r.slug} className="border-b border-border/60">
                        <td className="py-2 pr-4">
                          <Link href={`/residences/${r.slug}`} className="text-navy underline underline-offset-4 hover:text-gold">
                            {residenceHeading(r)}
                          </Link>
                        </td>
                        <td className="py-2 pr-4">{formatPrice(r)}</td>
                        {fx && (
                          <td className="py-2">
                            {r.priceKes === undefined
                              ? "On request"
                              : `${usd.format(r.priceKes / fx.rate)}${r.status === "For rent" ? " / month" : ""}`}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section>
            <h2 className="font-display text-2xl text-navy">Seeing the home before you fly</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Start with the filmed tour or the photo gallery on each listing page.</li>
              <li>
                Ask your questions on WhatsApp ({siteConfig.phone}). Nairobi is 7 hours ahead of Virginia in summer and 8 in
                winter, so a morning message from the US arrives in the Nairobi afternoon.
              </li>
              <li>
                Send someone you trust to the viewing: a relative, a friend or your advocate. Book it in their name with
                the Book a viewing button on the listing.
              </li>
              <li>Never send money on the strength of photos or a video call alone.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-navy">What you can own</h2>
            <p className="mt-3">
              Kenyan citizens, including those living abroad and dual citizens, can own land outright (freehold).
              Non-citizens can hold land on leasehold only, for up to 99 years (Constitution of Kenya, Article 65).
              Apartments are generally sold as leasehold units, so most apartment purchases look the same either way.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-navy">Paying safely and the costs to budget for</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                Hire a Kenyan advocate (lawyer) before you pay anything. They run the official search on the title,
                check that the seller owns it and that rates and service charge are paid up, and draw up the sale
                agreement.
              </li>
              <li>Pay through your advocate&apos;s client account, against signed documents, never to a personal account.</li>
              <li>
                Stamp duty on a property transfer is 4% of its value in Nairobi. Add your advocate&apos;s fees and the
                cost of moving the money.
              </li>
              <li>
                Renting: you sign the lease and pay the deposit and rent in KES. Read what the rent includes; each
                listing on this site says so.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-navy">Talk to us</h2>
            <p className="mt-3">
              Tell us what you&apos;re looking for and when you plan to be in Nairobi. Message us on WhatsApp or{" "}
              <Link href="/contact" className="text-navy underline underline-offset-4 hover:text-gold">
                send an enquiry
              </Link>
              , and see every home on the{" "}
              <Link href="/residences" className="text-navy underline underline-offset-4 hover:text-gold">
                residences page
              </Link>
              .
            </p>
          </section>
        </div>
      </article>

      {homes.length > 0 && (
        <section className="bg-stone py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
            {homes.slice(0, 3).map((r) => (
              <ResidenceCard key={r.slug} residence={r} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
