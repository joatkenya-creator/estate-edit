"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, User, Tag, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { navLinks, serviceLinks, siteConfig } from "@/lib/site";
import { regionShort, regionTagline } from "@/lib/region";
import { useRegion } from "@/components/region/region-context";
import { CartButton } from "@/components/cart/cart-button";
import { signOut } from "@/app/actions/auth";
import type { User as SupabaseUser } from "@supabase/supabase-js";

/** Signed-in account destinations — shared by the desktop dropdown and the
 *  mobile sheet so the two can't drift apart again. */
const accountLinks = [
  { href: "/account", label: "My Account" },
  { href: "/account/listings", label: "My Listings" },
  { href: "/account/orders", label: "My Orders" },
  { href: "/sell/post", label: "Post a Listing" },
];

function Wordmark({ inverted }: { inverted: boolean }) {
  const { region } = useRegion();
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-3">
      <Image
        src="/logo-mark.svg"
        alt=""
        width={46}
        height={40}
        priority
        unoptimized
        className="h-9 w-auto sm:h-10"
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-xl tracking-[0.02em] transition-colors sm:text-2xl",
            inverted ? "text-white" : "text-navy",
          )}
        >
          The Estate Edit
          {/* Auto-detected store region (from the visitor's location). Display only. */}
          <sup
            title="Your store region, detected automatically from your location"
            className={cn(
              "ml-1 align-super text-[0.55rem] font-semibold not-italic tracking-wide",
              inverted ? "text-gold-soft" : "text-gold",
            )}
          >
            {regionShort[region]}
          </sup>
        </span>
        <span
          className={cn(
            "mt-1 text-[0.6rem] uppercase tracking-[0.34em] transition-colors",
            inverted ? "text-gold-soft" : "text-gold",
          )}
        >
          {regionTagline[region]}
        </span>
      </span>
    </Link>
  );
}

function ServicesMenu({ inverted }: { inverted: boolean }) {
  return (
    <div className="group relative">
      <button
        type="button"
        className={cn(
          "flex items-center gap-1 text-sm font-medium tracking-wide transition-colors",
          inverted ? "text-white/85 hover:text-white" : "text-charcoal/75 hover:text-navy",
        )}
      >
        Services
        <ChevronDown className="size-3.5 transition-transform duration-200 group-hover:rotate-180" />
      </button>

      <div className="invisible absolute left-0 top-full w-64 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="overflow-hidden rounded-lg border border-border bg-white py-1.5 shadow-xl">
          {serviceLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="block px-4 py-2.5 text-sm text-charcoal/75 transition-colors hover:bg-stone hover:text-navy"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const { region } = useRegion();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Signed-in state for the account menu only (every real auth check is
  // server-side). The Supabase client is imported after the page's load event
  // so its ~50 KB stays off the first load; INITIAL_SESSION reads the session
  // from the cookie, so there is no network call on page view.
  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    const start = () =>
      import("@/lib/supabase/client").then(({ createClient }) => {
        if (cancelled) return;
        const { data } = createClient().auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
        unsubscribe = () => data.subscription.unsubscribe();
      });
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
      unsubscribe();
    };
  }, []);

  const inverted = !scrolled;
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const links = navLinks.filter((link) => !("kenyaOnly" in link) || region === "kenya");

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled
          ? "border-b border-border/70 bg-white shadow-[0_8px_30px_-20px_rgba(0,35,73,0.4)]"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-[100rem] items-center justify-between px-5 sm:px-8">
        <Wordmark inverted={inverted} />

        <div className="flex items-center gap-5 sm:gap-6">
          <nav className="hidden items-center gap-5 xl:flex">
            <ServicesMenu inverted={inverted} />
            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative text-sm font-medium tracking-wide transition-colors",
                    inverted
                      ? cn("hover:text-white", active ? "text-white" : "text-white/85")
                      : cn("hover:text-navy", active ? "text-navy" : "text-charcoal/75"),
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute -bottom-1.5 left-0 h-px bg-gold transition-all duration-300 group-hover:w-full",
                      active ? "w-full" : "w-0",
                    )}
                  />
                </Link>
              );
            })}

            {/* Sell link */}
            <Link
              href="/sell"
              className={cn(
                "group relative flex items-center gap-1.5 border-l pl-5 text-sm font-medium tracking-wide transition-colors",
                inverted
                  ? "border-white/20 text-gold-soft hover:text-gold"
                  : "border-border text-gold hover:text-gold-dark",
              )}
            >
              <Tag className="size-3.5" />
              Sell
            </Link>
          </nav>

          <span
            aria-hidden
            className={cn(
              "hidden h-5 w-px xl:block",
              inverted ? "bg-white/20" : "bg-charcoal/15",
            )}
          />

          <div className="flex shrink-0 items-center gap-3">
            {/* Veteran-owned credential badge — a trust indicator, not a brand mark.
                The white tile keeps it legible over both the transparent hero and
                the scrolled white bar. Hidden on phones to keep the nav usable;
                the footer credentials block carries it there. */}
            <Image
              src="/veteran-owned-badge.jpg"
              alt="Service-Disabled Veteran-Owned Small Business (SDVOSB) badge"
              title="Service-Disabled Veteran-Owned Small Business (SDVOSB), CVE Verified"
              width={500}
              height={375}
              priority
              className="hidden h-12 w-auto rounded-md bg-white p-0.5 ring-1 ring-black/10 sm:block lg:h-14"
            />

            <Button
              asChild
              className="hidden bg-navy text-white hover:bg-navy-soft sm:inline-flex"
            >
              <Link href="/contact">Book a Consultation</Link>
            </Button>

            <CartButton inverted={inverted} />

            {/* Account menu (desktop) */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="Account menu"
                    className={cn(
                      "hidden size-9 items-center justify-center rounded-full border transition-colors xl:flex",
                      inverted
                        ? "border-white/30 text-white hover:bg-white/10"
                        : "border-border text-navy hover:bg-stone",
                    )}
                  >
                    <User className="size-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  {accountLinks.map((link) => (
                    <DropdownMenuItem asChild key={link.href}>
                      <Link href={link.href}>{link.label}</Link>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <form action={signOut}>
                      <button type="submit" className="w-full text-left text-red-600">
                        Sign out
                      </button>
                    </form>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href="/auth/login"
                className={cn(
                  "hidden text-sm font-medium transition-colors xl:block",
                  inverted ? "text-white/80 hover:text-white" : "text-charcoal/70 hover:text-navy",
                )}
              >
                Sign in
              </Link>
            )}

            {/* Mobile menu */}
            <Sheet>
              <SheetTrigger asChild>
                <button
                  aria-label="Open menu"
                  className={cn(
                    "inline-flex size-10 items-center justify-center rounded-md border transition-colors xl:hidden",
                    inverted
                      ? "border-white/30 text-white hover:bg-white/10"
                      : "border-border text-navy hover:bg-stone",
                  )}
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 bg-navy text-white border-navy-soft">
                <SheetHeader>
                  <SheetTitle className="font-display text-2xl text-white">
                    The Estate Edit
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-2 flex flex-col gap-1 px-4">
                  <div className="border-b border-white/10 py-3">
                    <p className="mb-1 text-xs uppercase tracking-[0.2em] text-gold-soft">
                      Services
                    </p>
                    {serviceLinks.map((link) => (
                      <SheetClose asChild key={link.label}>
                        <Link
                          href={link.href}
                          className="block py-2.5 text-lg text-white/85 transition-colors hover:text-gold"
                        >
                          {link.label}
                        </Link>
                      </SheetClose>
                    ))}
                  </div>
                  {links.map((link) => (
                    <SheetClose asChild key={link.label}>
                      <Link
                        href={link.href}
                        aria-current={isActive(link.href) ? "page" : undefined}
                        className={cn(
                          "border-b border-white/10 py-4 text-lg transition-colors hover:text-gold",
                          isActive(link.href) ? "text-gold" : "text-white/85",
                        )}
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  ))}
                  <SheetClose asChild>
                    <Link
                      href="/sell"
                      className="border-b border-white/10 py-4 text-lg text-gold hover:text-gold-soft flex items-center gap-2"
                    >
                      <Tag className="size-4" /> Sell
                    </Link>
                  </SheetClose>

                  {/* Account section — mirrors the desktop dropdown, which is
                      hidden below xl and left mobile users with no way in. */}
                  {user && (
                    <div className="border-b border-white/10 py-3">
                      <p className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-gold-soft">
                        <User className="size-3.5" /> My Account
                      </p>
                      {accountLinks.map((link) => (
                        <SheetClose asChild key={link.href}>
                          <Link
                            href={link.href}
                            className="block py-2.5 text-lg text-white/85 transition-colors hover:text-gold"
                          >
                            {link.label}
                          </Link>
                        </SheetClose>
                      ))}
                    </div>
                  )}
                </nav>
                <div className="mt-auto flex flex-col gap-3 p-6">
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span className="uppercase tracking-[0.2em]">Store region</span>
                    <span className="font-semibold text-gold">
                      {regionTagline[region]}
                    </span>
                  </div>
                  <SheetClose asChild>
                    <Button asChild className="bg-gold text-navy hover:bg-gold-soft">
                      <Link href="/contact">Book a Consultation</Link>
                    </Button>
                  </SheetClose>
                  {user ? (
                    <form action={signOut}>
                      <button
                        type="submit"
                        className="w-full text-center text-sm font-medium text-red-300 transition-colors hover:text-red-200"
                      >
                        Sign out
                      </button>
                    </form>
                  ) : (
                    <SheetClose asChild>
                      <Link
                        href="/auth/login"
                        className="text-center text-sm font-medium text-white/80 hover:text-gold"
                      >
                        Sign in
                      </Link>
                    </SheetClose>
                  )}
                  {region !== "virginia" && (
                    <a
                      href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}
                      className="text-center text-xs text-white/60 transition-colors hover:text-gold"
                    >
                      {siteConfig.phone}
                    </a>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
