import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { ListingBookingPanel } from "@/components/ListingBookingPanel";
import { ListingCard } from "@/components/ListingCard";
import { Navbar } from "@/components/Navbar";
import { SafeImage } from "@/components/SafeImage";
import { MOCK_LISTINGS, type Listing } from "@/lib/mock-data";

interface ListingPageProps {
  params: Promise<{ id: string }>;
}

function findListingByParam(rawId: string): Listing | undefined {
  const direct = MOCK_LISTINGS.find((item) => item.id === rawId);
  if (direct) return direct;
  if (/^\d+$/.test(rawId)) {
    const index = Number.parseInt(rawId, 10) - 1;
    if (index >= 0 && index < MOCK_LISTINGS.length) {
      return MOCK_LISTINGS[index];
    }
  }
  return undefined;
}

export function generateStaticParams() {
  return MOCK_LISTINGS.map((listing) => ({ id: listing.id }));
}

export async function generateMetadata({
  params,
}: ListingPageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = findListingByParam(id);

  if (!listing) {
    return {
      title: "Listing Not Found — AAPAS Kolkata",
    };
  }

  return {
    title: `${listing.title} — Rent in ${listing.area} | AAPAS`,
    description: listing.description,
  };
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function ListingDetailPage({ params }: ListingPageProps) {
  const { id } = await params;
  const listing = findListingByParam(id);

  if (!listing) {
    notFound();
  }

  const relatedListings = MOCK_LISTINGS.filter(
    (item) => item.id !== listing.id
  ).slice(0, 3);

  return (
    <div className="flex min-h-full flex-col bg-cream text-text">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {/* Back Breadcrumb */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-navy"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Explore Rentals
            </Link>

            <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
              <Link href="/" className="hover:text-navy">
                Home
              </Link>
              <span className="mx-1.5">/</span>
              <Link
                href={`/explore?area=${encodeURIComponent(listing.area)}`}
                className="hover:text-navy"
              >
                {listing.area}
              </Link>
              <span className="mx-1.5">/</span>
              <span className="font-medium text-navy">{listing.category}</span>
            </nav>
          </div>

          {/* Main 2-Column Layout */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Photo, Description, Highlights, Owner Info */}
            <div className="space-y-6 lg:col-span-7">
              {/* Photo Card */}
              <div className="group overflow-hidden rounded-2xl border border-[#E2D9CC] bg-white shadow-xs transition-all duration-200 hover:shadow-lg">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F0E8DC]">
                  <SafeImage
                    src={listing.imageUrl}
                    alt={listing.title}
                    category={listing.category}
                    title={listing.title}
                    eager
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B2A4A]/40 via-transparent to-[#1B2A4A]/15"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center rounded-full border border-white/50 bg-[#FAF6F0]/92 px-3 py-1 text-xs font-semibold text-[#1B2A4A] shadow-xs backdrop-blur-md">
                    {listing.category}
                  </span>
                  {listing.owner.verified && (
                    <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#2A7B5F]/92 px-3 py-1 text-xs font-semibold text-white shadow-xs backdrop-blur-md">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Verified Listing
                    </span>
                  )}
                  <span className="absolute bottom-4 right-4 rounded-xl bg-[#1B2A4A]/90 px-3 py-1.5 text-xs font-semibold text-[#FAF6F0] shadow-xs backdrop-blur-md">
                    Condition: {listing.condition}
                  </span>
                </div>
              </div>

              {/* Title & Pickup Area */}
              <div className="rounded-2xl border border-border bg-surface p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-cream px-3 py-1 font-medium text-navy">
                    <MapPin
                      className="h-3.5 w-3.5 text-gold"
                      aria-hidden="true"
                    />
                    Pickup in {listing.area}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-beige px-3 py-1 font-medium text-navy">
                    {listing.condition}
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                  {listing.title}
                </h1>

                <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Description
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text sm:text-base">
                  {listing.description}
                </p>

                {listing.highlights.length > 0 && (
                  <>
                    <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-text-muted">
                      What&apos;s Included
                    </h2>
                    <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {listing.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-center gap-2 rounded-xl border border-border/80 bg-cream/60 px-3 py-2 text-sm text-text"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-verified/15 text-verified">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              {/* Owner Information Card */}
              <section
                aria-labelledby="owner-info-heading"
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1B2A4A] text-sm font-bold text-[#FAF6F0] ring-2 ring-[#C9963E]/30"
                    >
                      {getInitials(listing.owner.name)}
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                        Listed by
                      </p>
                      <h2
                        id="owner-info-heading"
                        className="mt-0.5 flex flex-wrap items-center gap-1.5 text-lg font-bold text-navy"
                      >
                        {listing.owner.name}
                        {listing.owner.verified && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-verified/12 px-2 py-0.5 text-[11px] font-semibold text-verified">
                            <BadgeCheck
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Verified
                          </span>
                        )}
                      </h2>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                        <span className="inline-flex items-center gap-1">
                          <MapPin
                            className="h-3.5 w-3.5 text-gold"
                            aria-hidden="true"
                          />
                          {listing.owner.area}
                        </span>
                        {listing.owner.institution && (
                          <span className="inline-flex items-center gap-1">
                            <GraduationCap
                              className="h-3.5 w-3.5 text-slate-blue"
                              aria-hidden="true"
                            />
                            {listing.owner.institution}
                          </span>
                        )}
                        <span>Member since {listing.owner.memberSince}</span>
                      </div>
                    </div>
                  </div>

                  <div className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl border border-border bg-cream px-3 py-2 text-sm tabular-nums">
                    <Star
                      className="h-4 w-4 fill-gold text-gold"
                      aria-hidden="true"
                    />
                    <span className="font-bold text-navy">
                      {listing.owner.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-text-muted">
                      ({listing.owner.reviewCount} reviews)
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-beige/70 px-4 py-3 text-xs leading-relaxed text-text-muted">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-verified"
                    aria-hidden="true"
                  />
                  <p>
                    Always inspect the item together at pickup in{" "}
                    <span className="font-semibold text-navy">
                      {listing.area}
                    </span>{" "}
                    and capture handover photos so deposits are refunded
                    smoothly.
                  </p>
                </div>
              </section>
            </div>

            {/* Right Column: Sticky Booking & Live Cost Calculator */}
            <aside className="lg:sticky lg:top-20 lg:col-span-5">
              <ListingBookingPanel listing={listing} />
            </aside>
          </div>

          {/* Related Listings */}
          <section
            aria-labelledby="related-listings-heading"
            className="mt-14 border-t border-border pt-10"
          >
            <div className="mb-6 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                  Keep Exploring
                </p>
                <h2
                  id="related-listings-heading"
                  className="mt-1 text-xl font-bold tracking-tight text-navy sm:text-2xl"
                >
                  More Gear Around Kolkata
                </h2>
              </div>
              <Link
                href="/explore"
                className="text-sm font-semibold text-navy underline-offset-4 hover:underline"
              >
                View all →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedListings.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
