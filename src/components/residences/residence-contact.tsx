"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { cn, whatsappUrl } from "@/lib/utils";
import { DEVELOPMENTS_WHATSAPP, siteConfig } from "@/lib/site";
import { enquireHref, formatPrice, isUnavailable, residenceHeading, type Residence } from "@/lib/residences";

/**
 * WhatsApp (prefilled with the home and its URL), call, and Book a viewing
 * (the contact form, pre-filled with this listing). Every tap fires a GA4
 * event with the residence's slug, so leads are counted per listing.
 */
export function ResidenceContact({
  residence: r,
  url,
  dark = false,
  trackView = false,
}: {
  residence: Residence;
  url: string;
  dark?: boolean;
  /** Fire `listing_view` once; set on one instance per page. */
  trackView?: boolean;
}) {
  const params = {
    listing_type: "residence",
    listing_slug: r.slug,
    listing_title: r.name,
    location: r.area,
    ...(r.priceKes !== undefined ? { value: r.priceKes, currency: "KES" } : {}),
  };
  useEffect(() => {
    if (trackView) track("listing_view", params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r.slug, trackView]);

  const primary = dark ? "bg-gold text-navy hover:bg-gold-soft" : "bg-navy text-white hover:bg-navy-soft";
  const outline = dark
    ? "border-white/30 bg-white/5 text-white hover:bg-white/10 hover:text-white"
    : "border-navy/30 text-navy hover:bg-navy/5";
  const btn = "group h-auto min-h-13 w-full whitespace-normal px-7 py-3 text-base sm:w-auto";

  if (isUnavailable(r)) {
    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button asChild size="lg" className={cn(btn, primary)}>
          <Link href="/residences">See available homes</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className={cn(btn, outline)}>
          <Link href={enquireHref(r)} onClick={() => track("enquiry_click", params)}>
            Ask about similar homes
          </Link>
        </Button>
      </div>
    );
  }

  const message = `Hi, I'm interested in ${residenceHeading(r)} (${r.name}), ${formatPrice(r)}. ${url}`;
  const contact = (event: "whatsapp_click" | "phone_click" | "viewing_click") => () => {
    track(event, params);
    track("seller_contact", { ...params, method: event });
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Button asChild size="lg" className={cn(btn, "bg-green-700 text-white hover:bg-green-800")}>
        <a href={whatsappUrl(message, DEVELOPMENTS_WHATSAPP)} target="_blank" rel="noopener noreferrer" onClick={contact("whatsapp_click")}>
          <MessageCircle className="size-4" aria-hidden="true" />
          WhatsApp us
        </a>
      </Button>
      <Button asChild size="lg" className={cn(btn, primary)}>
        <Link href={enquireHref(r)} onClick={contact("viewing_click")}>
          <CalendarCheck className="size-4" aria-hidden="true" />
          Book a viewing
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline" className={cn(btn, outline)}>
        <a href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`} onClick={contact("phone_click")}>
          <Phone className="size-4" aria-hidden="true" />
          Call {siteConfig.phone}
        </a>
      </Button>
    </div>
  );
}
