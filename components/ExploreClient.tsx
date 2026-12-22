"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import type { KolkataArea, Listing, ListingCategory } from "@/lib/mock-data";

const AREA_FILTERS: Array<"All Kolkata" | KolkataArea> = [
  "All Kolkata",
  "Jadavpur & JU",
  "Salt Lake / Sector V",
  "College Street",
  "Gariahat",
];

type CategoryFilterKey =
  | "all"
  | "cameras"
  | "laptops"
  | "calculators"
  | "camping"
  | "projectors"
  | "tools";

const CATEGORY_FILTERS: Array<{
  key: CategoryFilterKey;
  label: string;
  mappedCategory?: ListingCategory;
}> = [
  { key: "all", label: "All Categories" },
  { key: "cameras", label: "Cameras", mappedCategory: "Cameras & Optics" },
  { key: "laptops", label: "Laptops", mappedCategory: "Laptops & Tech" },
  {
    key: "calculators",
    label: "Calculators",
    mappedCategory: "Academic Essentials",
  },
  {
    key: "camping",
    label: "Travel & Camping",
    mappedCategory: "Outdoor & Travel",
  },
  {
    key: "projectors",
    label: "Projectors",
    mappedCategory: "Audio & Projection",
  },
  { key: "tools", label: "Power Tools" },
];

type SortOption = "recommended" | "price-asc" | "price-desc" | "rating-desc";

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Highest Rated" },
];

const MAX_PRICE_LIMIT = 2000;
const MIN_PRICE_LIMIT = 50;

function normalizeCategoryParam(raw: string | null): CategoryFilterKey {
  if (!raw) return "all";
  const value = raw.trim().toLowerCase();
  if (value.includes("camera") || value.includes("optic")) return "cameras";
  if (value.includes("laptop") || value.includes("tech")) return "laptops";
  if (value.includes("calc") || value.includes("academic")) return "calculators";
  if (value.includes("camp") || value.includes("travel") || value.includes("outdoor"))
    return "camping";
  if (value.includes("project") || value.includes("audio")) return "projectors";
  if (value.includes("tool")) return "tools";
  return "all";
}

function normalizeAreaParam(raw: string | null): "All Kolkata" | KolkataArea {
  if (!raw) return "All Kolkata";
  const lower = raw.trim().toLowerCase();
  const match = AREA_FILTERS.find((item) => item.toLowerCase() === lower);
  if (match) return match;
  if (lower.includes("jadavpur") || lower.includes("ju")) return "Jadavpur & JU";
  if (lower.includes("salt lake") || lower.includes("sector v"))
    return "Salt Lake / Sector V";
  if (lower.includes("college street")) return "College Street";
  if (lower.includes("gariahat")) return "Gariahat";
  return "All Kolkata";
}

function matchesCategory(listing: Listing, key: CategoryFilterKey): boolean {
  if (key === "all") return true;
  if (key === "tools") {
    const haystack = `${listing.title} ${listing.description}`.toLowerCase();
    return haystack.includes("power tool") || haystack.includes("drill");
  }
  const config = CATEGORY_FILTERS.find((c) => c.key === key);
  return config?.mappedCategory ? listing.category === config.mappedCategory : true;
}

interface ExploreClientProps {
  listings: Listing[];
}

export function ExploreClient({ listings }: ExploreClientProps) {
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [selectedArea, setSelectedArea] = useState<"All Kolkata" | KolkataArea>(
    () => normalizeAreaParam(searchParams.get("area"))
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilterKey>(
    () => normalizeCategoryParam(searchParams.get("category"))
  );
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE_LIMIT);
  const [sortBy, setSortBy] = useState<SortOption>("recommended");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedArea !== "All Kolkata" ||
    selectedCategory !== "all" ||
    maxPrice < MAX_PRICE_LIMIT;

  const activeFilterCount =
    (selectedArea !== "All Kolkata" ? 1 : 0) +
    (selectedCategory !== "all" ? 1 : 0) +
    (maxPrice < MAX_PRICE_LIMIT ? 1 : 0);

  function resetFilters() {
    setQuery("");
    setSelectedArea("All Kolkata");
    setSelectedCategory("all");
    setMaxPrice(MAX_PRICE_LIMIT);
    setSortBy("recommended");
  }

  const filteredListings = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    const filtered = listings.filter((listing) => {
      if (selectedArea !== "All Kolkata" && listing.area !== selectedArea) {
        return false;
      }
      if (!matchesCategory(listing, selectedCategory)) {
        return false;
      }
      if (listing.dailyPrice > maxPrice) {
        return false;
      }
      if (trimmed) {
        const searchable = [
          listing.title,
          listing.description,
          listing.category,
          listing.area,
          listing.owner.name,
          listing.owner.institution ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(trimmed)) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.dailyPrice - b.dailyPrice);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.dailyPrice - a.dailyPrice);
        break;
      case "rating-desc":
        sorted.sort((a, b) => b.owner.rating - a.owner.rating);
        break;
      case "recommended":
      default:
        break;
    }

    return sorted;
  }, [listings, query, selectedArea, selectedCategory, maxPrice, sortBy]);

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="text-sm font-bold text-navy">Filters</h2>
        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasActiveFilters}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-blue transition-colors hover:text-navy disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Filters
        </button>
      </div>

      {/* Kolkata Area Pills */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Kolkata Area
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {AREA_FILTERS.map((area) => {
            const active = selectedArea === area;
            return (
              <button
                key={area}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedArea(area)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                  active
                    ? "bg-navy text-surface"
                    : "border border-border bg-cream text-text hover:bg-beige hover:text-navy"
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Pills */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          Category
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {CATEGORY_FILTERS.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.key)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                  active
                    ? "bg-navy text-surface"
                    : "border border-border bg-cream text-text hover:bg-beige hover:text-navy"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Max Price Slider */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="max-price-slider"
            className="text-xs font-semibold uppercase tracking-wider text-text-muted"
          >
            Max Price / Day
          </label>
          <span className="rounded-md bg-beige px-2 py-0.5 text-xs font-bold text-navy tabular-nums">
            ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </div>
        <input
          id="max-price-slider"
          type="range"
          min={MIN_PRICE_LIMIT}
          max={MAX_PRICE_LIMIT}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-beige accent-navy"
        />
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-text-muted tabular-nums">
          <span>₹50</span>
          <span>₹2,000</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Page Heading */}
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
          Kolkata Marketplace
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Explore Rentals
        </h1>
        <p className="mt-1.5 text-sm text-text-muted sm:text-base">
          Verified gear from students and neighbors across Kolkata.
        </p>
      </div>

      {/* Top Search & Sort Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search input */}
        <div className="relative flex-1">
          <label htmlFor="explore-search" className="sr-only">
            Search rentals
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cameras, laptops, calculators, areas..."
            className="h-10 w-full rounded-xl border border-border bg-cream/60 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          {/* Mobile filter toggle */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-beige px-3.5 text-xs font-semibold text-navy transition-colors hover:bg-border/60 lg:hidden"
          >
            {mobileFiltersOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            )}
            Filters
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-navy px-1.5 text-[10px] font-bold text-surface tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Result count */}
          <p className="text-xs font-medium text-text-muted tabular-nums sm:px-2 sm:text-sm">
            <span className="font-semibold text-navy">
              {filteredListings.length}
            </span>{" "}
            {filteredListings.length === 1
              ? "rental available"
              : "rentals available"}
          </p>

          {/* Sort dropdown */}
          <div className="relative">
            <label htmlFor="explore-sort" className="sr-only">
              Sort rentals
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <select
              id="explore-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 cursor-pointer appearance-none rounded-xl border border-border bg-cream/60 pl-8 pr-8 text-xs font-semibold text-navy focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15 sm:text-sm"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="mt-4 rounded-2xl border border-border bg-surface p-5 lg:hidden">
          {filterPanelContent}
        </div>
      )}

      {/* Main Content Layout */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Filter rentals"
          className="hidden rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-20 lg:col-span-3 lg:block"
        >
          {filterPanelContent}
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {filteredListings.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-beige/60 px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface text-navy">
                <SearchX className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-navy">
                No matching rentals found
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-text-muted">
                Try broadening your keyword, increasing the max daily budget, or
                switching to All Kolkata.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
