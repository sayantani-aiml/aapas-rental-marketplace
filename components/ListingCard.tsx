"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Calculator,
  Camera,
  Gamepad2,
  Laptop,
  MapPin,
  Music,
  Package,
  Projector,
  Star,
  Tent,
  Wrench,
} from "lucide-react";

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

interface CategoryVisual {
  icon: typeof Camera;
  bgClass: string;
  iconClass: string;
  tagLabel: string;
}

const DEFAULT_VISUAL: CategoryVisual = {
  icon: Package,
  bgClass: "bg-[#EAE3D7]",
  iconClass: "text-navy",
  tagLabel: "Student Essential",
};

function getCategoryVisual(category: string): CategoryVisual {
  const key = category.toLowerCase();
  if (key.includes("camera") || key.includes("photo") || key.includes("optic")) {
    return {
      icon: Camera,
      bgClass: "bg-[#EAE3D7]",
      iconClass: "text-navy",
      tagLabel: "Creator Pick",
    };
  }
  if (key.includes("laptop") || key.includes("electronic") || key.includes("tech")) {
    return {
      icon: Laptop,
      bgClass: "bg-[#E5E9F0]",
      iconClass: "text-slate-blue",
      tagLabel: "Student Essential",
    };
  }
  if (key.includes("academic") || key.includes("study") || key.includes("calc")) {
    return {
      icon: Calculator,
      bgClass: "bg-[#EDE6DA]",
      iconClass: "text-navy",
      tagLabel: "Student Essential",
    };
  }
  if (key.includes("outdoor") || key.includes("camp") || key.includes("travel")) {
    return {
      icon: Tent,
      bgClass: "bg-[#E2EBE6]",
      iconClass: "text-verified",
      tagLabel: "Weekend Ready",
    };
  }
  if (key.includes("project") || key.includes("audio")) {
    return {
      icon: Projector,
      bgClass: "bg-[#E9E4DC]",
      iconClass: "text-navy",
      tagLabel: "Society Favorite",
    };
  }
  if (key.includes("music") || key.includes("guitar")) {
    return {
      icon: Music,
      bgClass: "bg-[#EFE7D8]",
      iconClass: "text-navy",
      tagLabel: "Campus Favorite",
    };
  }
  if (key.includes("game")) {
    return {
      icon: Gamepad2,
      bgClass: "bg-[#E5E9F0]",
      iconClass: "text-slate-blue",
      tagLabel: "Hostel Night",
    };
  }
  if (key.includes("access") || key.includes("tool")) {
    return {
      icon: Wrench,
      bgClass: "bg-[#EFE7D8]",
      iconClass: "text-slate-blue",
      tagLabel: "Student Essential",
    };
  }
  return DEFAULT_VISUAL;
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ListingCard({ listing, onOwnerClick }: ListingCardProps) {
  const visual = getCategoryVisual(listing.category);
  const Icon = visual.icon;
  const rating = listing.owner.rating;
  const isVerified = listing.owner.verified ?? true;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-slate-blue/40">
      {/* 4:3 Item Photo or Placeholder */}
      <Link
        href={`/listing/${listing.id}`}
        aria-label={`View details for ${listing.title}`}
        className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden ${visual.bgClass}`}
      >
        {listing.imageUrl ? (
          <>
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
          </>
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border/70 bg-surface/80 transition-transform duration-200 group-hover:scale-105">
            <Icon
              className={`h-8 w-8 stroke-[1.75] ${visual.iconClass}`}
              aria-hidden="true"
            />
          </div>
        )}

        {/* Corner Tag Pill */}
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-border bg-cream/95 px-2.5 py-1 text-[11px] font-semibold tracking-tight text-navy shadow-xs">
          {visual.tagLabel}
        </span>

        {/* Condition chip */}
        {listing.condition && (
          <span className="absolute bottom-3 right-3 rounded-md bg-navy/85 px-2 py-0.5 text-[11px] font-medium text-surface">
            {listing.condition}
          </span>
        )}
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-1 text-xs text-text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
          <span className="truncate">{listing.area}</span>
        </div>

        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-text">
          <Link
            href={`/listing/${listing.id}`}
            className="transition-colors hover:text-[#1B2A4A] hover:underline"
          >
            {listing.title}
          </Link>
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
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOwnerClick?.(listing.owner.name);
                }}
                className="truncate text-left transition-colors hover:text-[#1B2A4A] hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
              >
                {listing.owner.name}
              </button>
              {isVerified && (
                <BadgeCheck
                  className="h-3.5 w-3.5 shrink-0 text-verified"
                  aria-label="Verified owner"
                />
              )}
            </span>
            {typeof rating === "number" ? (
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-navy tabular-nums">
                <Star
                  className="h-3.5 w-3.5 fill-gold text-gold"
                  aria-hidden="true"
                />
                {rating.toFixed(1)}
              </span>
            ) : (
              <span className="shrink-0 text-[11px] font-medium text-verified">
                Verified
              </span>
            )}
          </div>

          {/* Action */}
          <Link
            href={
              listing.id !== undefined && listing.id !== null && String(listing.id) !== ""
                ? `/checkout/${encodeURIComponent(String(listing.id))}`
                : "/explore"
            }
            className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Rent Now
          </Link>
        </div>
      </div>
    </article>
  );
}
