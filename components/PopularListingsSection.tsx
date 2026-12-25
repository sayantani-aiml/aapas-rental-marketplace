"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import type { KolkataArea, Listing } from "@/lib/mock-data";

const NEIGHBORHOOD_TABS: Array<"All Kolkata" | Exclude<KolkataArea, "Gariahat">> = [
  "All Kolkata",
  "Jadavpur & JU",
  "Salt Lake / Sector V",
  "College Street",
];

interface PopularListingsSectionProps {
  listings: Listing[];
}

export function PopularListingsSection({
  listings,
}: PopularListingsSectionProps) {
  const [activeTab, setActiveTab] =
    useState<(typeof NEIGHBORHOOD_TABS)[number]>("All Kolkata");

  const filteredListings =
    activeTab === "All Kolkata"
      ? listings
      : listings.filter((item) => item.area === activeTab);

  return (
    <section
      aria-labelledby="popular-kolkata-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
            Verified Neighborhood Gear
          </p>
          <h2
            id="popular-kolkata-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-navy sm:text-3xl"
          >
            Popular Near You in Kolkata
          </h2>
        </div>

        <Link
          href={
            activeTab === "All Kolkata"
              ? "/explore"
              : `/explore?area=${encodeURIComponent(activeTab)}`
          }
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-slate-blue"
        >
          View all rentals
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Neighborhood Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter listings by Kolkata neighborhood"
        className="mt-6 flex flex-wrap items-center gap-2 border-b border-border pb-4"
      >
        {NEIGHBORHOOD_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                isActive
                  ? "bg-navy text-surface"
                  : "border border-border bg-surface text-text-muted hover:bg-beige hover:text-navy"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* 3-Column Responsive Grid */}
      {filteredListings.length > 0 ? (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="mt-7 rounded-2xl border border-dashed border-[#E2D9CC] bg-[#F0E8DC]/60 px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#1B2A4A]">
            No items listed in {activeTab} just yet.
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Switch to All Kolkata or list the first item in your area.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab("All Kolkata")}
            className="mt-4 inline-flex cursor-pointer items-center rounded-xl bg-[#1B2A4A] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#121D35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9963E]"
          >
            Show All Kolkata
          </button>
        </div>
      )}
    </section>
  );
}
