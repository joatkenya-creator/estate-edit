import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { ResidenceCard } from "@/components/residences/residence-card";
import { getRegion } from "@/lib/region.server";
import { RESIDENCES_LIVE } from "@/lib/site";
import { US_SITE_URL } from "@/lib/seo";
import { areaHref, atArea, getResidences, isUnavailable, residencesIndexCopy } from "@/lib/residences";

/**
 * Homepage residences band: links from the strongest page on the domain to
 * each available home and its area page. Hidden when nothing is available.
 * On us.estateedit.org it also points diaspora buyers at the from-abroad guide.
 */
export async function ResidencesTeaser() {
  if (!RESIDENCES_LIVE) return null;
  const homes = getResidences().filter((r) => !isUnavailable(r));
  if (!homes.length) return null;
  const region = await getRegion();
  const copy = residencesIndexCopy(homes);
  const areas = [...new Set(homes.map((r) => r.area))];

  return (
    <section id="residences" className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="eyebrow mb-4">Residences</p>
            <h2 className="text-balance font-display text-4xl font-light text-navy sm:text-5xl">{copy.title}</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{copy.intro}</p>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {homes.slice(0, 3).map((r) => (
            <ResidenceCard key={r.slug} residence={r} />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button asChild size="lg" className="group h-12 bg-navy px-7 text-white hover:bg-navy-soft">
            <Link href="/residences">
              All residences
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Button>
          {areas.map((a) => (
            <Link key={a} href={areaHref(a)} className="text-sm text-navy underline underline-offset-4 hover:text-gold">
              Homes {atArea(a)}
            </Link>
          ))}
          {region === "virginia" && (
            <Link href={`${US_SITE_URL}/buying-in-nairobi-from-abroad`} className="text-sm text-navy underline underline-offset-4 hover:text-gold">
              Buying in Nairobi from abroad
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
