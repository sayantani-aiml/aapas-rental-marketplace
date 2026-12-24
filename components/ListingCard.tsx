import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import type { Listing, ListingCategory } from "@/lib/mock-data";

interface ListingCardProps {
  listing: Listing;
}

const CATEGORY_VISUALS: Record<
  ListingCategory,
  {
    bgClass: string;
    tagLabel: string;
  }
> = {
  "Cameras & Optics": {
    bgClass: "bg-[#EAE3D7]",
    tagLabel: "Creator Pick",
  },
  "Laptops & Tech": {
    bgClass: "bg-[#E5E9F0]",
    tagLabel: "Student Essential",
  },
  "Academic Essentials": {
    bgClass: "bg-[#EDE6DA]",
    tagLabel: "Student Essential",
  },
  "Outdoor & Travel": {
    bgClass: "bg-[#E2EBE6]",
    tagLabel: "Weekend Ready",
  },
  "Audio & Projection": {
    bgClass: "bg-[#E9E4DC]",
    tagLabel: "Society Favorite",
  },
  Accessories: {
    bgClass: "bg-[#EFE7D8]",
    tagLabel: "Student Essential",
  },
};

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ListingCard({ listing }: ListingCardProps) {
  const visual = CATEGORY_VISUALS[listing.category];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-slate-blue/40">
      {/* 4:3 Item Photo */}
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden ${visual.bgClass}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={listing.imageUrl}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Subtle legibility gradient for overlaid badges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/25 via-transparent to-navy/10"
        />

        {/* Corner Tag Pill */}
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-border bg-cream/95 px-2.5 py-1 text-[11px] font-semibold tracking-tight text-navy shadow-xs">
          {visual.tagLabel}
        </span>

        {/* Condition chip */}
        <span className="absolute bottom-3 right-3 rounded-md bg-navy/85 px-2 py-0.5 text-[11px] font-medium text-surface">
          {listing.condition}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-1 text-xs text-text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
          <span className="truncate">{listing.area}</span>
        </div>

        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-text">
          {listing.title}
        </h3>

        {/* Bottom aligned price, owner, and action block */}
        <div className="mt-auto pt-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="tabular-nums text-navy">
              <span className="text-xl font-bold">
                ₹{formatINR(listing.dailyPrice)}
              </span>
              <span className="ml-1 text-xs font-medium text-text-muted">
                / day
              </span>
            </p>
          </div>
          <p className="mt-0.5 text-xs text-text-muted tabular-nums">
            ₹{formatINR(listing.deposit)} refundable deposit
          </p>

          {/* Owner row */}
          <div className="mt-3 flex items-center justify-between border-t border-border/80 pt-3 text-xs">
            <span className="inline-flex min-w-0 items-center gap-1 font-medium text-text">
              <span className="truncate">{listing.owner.name}</span>
              {listing.owner.verified && (
                <BadgeCheck
                  className="h-3.5 w-3.5 shrink-0 text-verified"
                  aria-label="Verified owner"
                />
              )}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-navy tabular-nums">
              <Star
                className="h-3.5 w-3.5 fill-gold text-gold"
                aria-hidden="true"
              />
              {listing.owner.rating.toFixed(1)}
            </span>
          </div>

          {/* Action */}
          <Link
            href={`/listing/${listing.id}`}
            className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Rent Now
          </Link>
        </div>
      </div>
    </article>
  );
}
