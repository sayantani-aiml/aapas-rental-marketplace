"use client";

import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import { SafeImage, getCategoryPlaceholderStyle } from "@/components/SafeImage";

export interface ListingCardData {
  id: string | number;
  title: string;
  category: string;
  dailyPrice: number;
  deposit: number;
  area: string;
  condition?: string;
  imageUrl?: string | null;
  owner: {
    name: string;
    rating?: number;
    verified?: boolean;
  };
}

interface ListingCardProps {
  listing: ListingCardData;
  onOwnerClick?: (ownerName: string) => void;
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ListingCard({ listing, onOwnerClick }: ListingCardProps) {
  const style = getCategoryPlaceholderStyle(listing.category);
  const rating = listing.owner.rating;
  const isVerified = listing.owner.verified ?? true;
  const checkoutHref =
    listing.id !== undefined && listing.id !== null && String(listing.id) !== ""
      ? `/checkout/${encodeURIComponent(String(listing.id))}`
      : "/explore";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2D9CC] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B2A4A]/30 hover:shadow-lg">
      {/* 4:3 Item Photo with Safe Fallback */}
      <Link
        href={`/listing/${listing.id}`}
        aria-label={`View details for ${listing.title}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#F0E8DC]"
      >
        <SafeImage
          src={listing.imageUrl}
          alt={listing.title}
          category={listing.category}
          title={listing.title}
          className="transition-transform duration-300 group-hover:scale-105"
        />

        {/* Subtle legibility gradient for crisp overlaid badges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B2A4A]/45 via-transparent to-[#1B2A4A]/15"
        />

        {/* Top-left: Category / Editorial Tag Pill */}
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-white/60 bg-[#FAF6F0]/90 px-2.5 py-1 text-[11px] font-semibold tracking-tight text-[#1B2A4A] shadow-xs backdrop-blur-md">
          {style.accentLabel}
        </span>

        {/* Top-right: Verified Badge */}
        {isVerified && (
          <span
            title="Verified Student / Neighbor"
            className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#2A7B5F]/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow-xs backdrop-blur-md"
          >
            <BadgeCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
            Verified
          </span>
        )}

        {/* Bottom-left: High-contrast Daily Price Tag */}
        <span className="absolute bottom-3 left-3 inline-flex items-baseline gap-0.5 rounded-lg bg-[#1B2A4A]/88 px-2.5 py-1 text-[#FAF6F0] shadow-xs backdrop-blur-md tabular-nums">
          <span className="text-xs font-bold">₹{formatINR(listing.dailyPrice)}</span>
          <span className="text-[10px] font-medium text-[#FAF6F0]/80">/day</span>
        </span>

        {/* Bottom-right: Condition chip */}
        {listing.condition && (
          <span className="absolute bottom-3 right-3 rounded-lg border border-white/50 bg-[#FAF6F0]/90 px-2 py-1 text-[10px] font-semibold text-[#1B2A4A] shadow-xs backdrop-blur-md">
            {listing.condition}
          </span>
        )}
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-text-muted">
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C9963E]" aria-hidden="true" />
            <span className="truncate">{listing.area}</span>
          </span>
          <span className="shrink-0 truncate text-[11px] font-medium text-[#626875]">
            {listing.category}
          </span>
        </div>

        <h3 className="line-clamp-2 min-h-[2.75rem] font-heading text-base font-bold leading-snug text-[#1B2A4A]">
          <Link
            href={`/listing/${listing.id}`}
            className="transition-colors hover:text-[#2E426B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9963E]"
          >
            {listing.title}
          </Link>
        </h3>

        {/* Bottom-aligned deposit, owner, and CTA */}
        <div className="mt-auto pt-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[#1B2A4A] tabular-nums">
              <span className="text-xl font-bold">₹{formatINR(listing.dailyPrice)}</span>
              <span className="ml-1 text-xs font-medium text-[#626875]">/ day</span>
            </p>
            <p className="truncate text-[11px] font-medium text-[#626875] tabular-nums">
              ₹{formatINR(listing.deposit)} deposit
            </p>
          </div>

          {/* Owner row */}
          <div className="mt-3 flex items-center justify-between border-t border-[#E2D9CC]/80 pt-3 text-xs">
            <span className="inline-flex min-w-0 items-center gap-1 font-medium text-[#1E2430]">
              {onOwnerClick ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOwnerClick(listing.owner.name);
                  }}
                  className="cursor-pointer truncate text-left transition-colors hover:text-[#1B2A4A] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9963E]"
                >
                  {listing.owner.name}
                </button>
              ) : (
                <span className="truncate">{listing.owner.name}</span>
              )}
              {isVerified && (
                <BadgeCheck
                  className="h-3.5 w-3.5 shrink-0 text-[#2A7B5F]"
                  aria-label="Verified owner"
                />
              )}
            </span>

            {typeof rating === "number" ? (
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#1B2A4A] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#C9963E] text-[#C9963E]" aria-hidden="true" />
                {rating.toFixed(1)}
              </span>
            ) : (
              <span className="shrink-0 text-[11px] font-semibold text-[#2A7B5F]">
                Verified
              </span>
            )}
          </div>

          {/* Primary Action */}
          <Link
            href={checkoutHref}
            className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#1B2A4A] px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-all duration-200 hover:bg-[#121D35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9963E]"
          >
            Rent Now
          </Link>
        </div>
      </div>
    </article>
  );
}
