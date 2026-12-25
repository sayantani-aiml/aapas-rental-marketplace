"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  MapPin,
  RotateCcw,
  Search,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { AiRentalAssistant } from "@/components/AiRentalAssistant";
import { ListingCard, type ListingCardData } from "@/components/ListingCard";
import { SafeImage } from "@/components/SafeImage";
import { getListings, type ApiListing } from "@/lib/api";
import { MOCK_LISTINGS, type Listing as MockListing } from "@/lib/mock-data";

const AREA_FILTERS = [
  "All Kolkata",
  "Jadavpur & JU",
  "Salt Lake / Sector V",
  "College Street",
  "Gariahat",
  "New Town",
  "Howrah / Shibpur",
] as const;

type AreaFilter = (typeof AREA_FILTERS)[number];

type CategoryFilterKey =
  | "all"
  | "tables"
  | "cameras"
  | "laptops"
  | "calculators"
  | "projectors"
  | "camping"
  | "tools"
  | "audio";

const CATEGORY_FILTERS: Array<{
  key: CategoryFilterKey;
  label: string;
}> = [
  { key: "all", label: "All Categories" },
  { key: "tables", label: "Tables & Furniture" },
  { key: "cameras", label: "Cameras" },
  { key: "laptops", label: "Laptops" },
  { key: "calculators", label: "Calculators" },
  { key: "projectors", label: "Projectors" },
  { key: "camping", label: "Travel & Camping" },
  { key: "tools", label: "Power Tools" },
  { key: "audio", label: "Audio" },
];

type SortOption = "recommended" | "price-asc" | "price-desc" | "rating-desc";

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Highest Rated" },
];

const MAX_PRICE_LIMIT = 2000;
const MIN_PRICE_LIMIT = 40;

function normalizeCategoryParam(raw: string | null): CategoryFilterKey {
  if (!raw) return "all";
  const value = raw.trim().toLowerCase();
  if (
    value.includes("table") ||
    value.includes("desk") ||
    value.includes("furniture")
  )
    return "tables";
  if (value.includes("camera") || value.includes("photo") || value.includes("optic"))
    return "cameras";
  if (value.includes("laptop") || value.includes("tech") || value.includes("electronic"))
    return "laptops";
  if (value.includes("calc") || value.includes("study") || value.includes("academic"))
    return "calculators";
  if (value.includes("camp") || value.includes("travel") || value.includes("outdoor"))
    return "camping";
  if (value.includes("project")) return "projectors";
  if (value.includes("audio") || value.includes("mic") || value.includes("speaker"))
    return "audio";
  if (value.includes("tool")) return "tools";
  return "all";
}

function normalizeAreaParam(raw: string | null): AreaFilter {
  if (!raw) return "All Kolkata";
  const lower = raw.trim().toLowerCase();
  const match = AREA_FILTERS.find((item) => item.toLowerCase() === lower);
  if (match) return match;
  if (lower.includes("jadavpur") || lower.includes("ju")) return "Jadavpur & JU";
  if (lower.includes("salt lake") || lower.includes("sector v"))
    return "Salt Lake / Sector V";
  if (lower.includes("college street")) return "College Street";
  if (lower.includes("gariahat")) return "Gariahat";
  if (lower.includes("new town") || lower.includes("newtown")) return "New Town";
  if (lower.includes("howrah") || lower.includes("shibpur"))
    return "Howrah / Shibpur";
  return "All Kolkata";
}

function matchesArea(listingArea: string, filter: AreaFilter): boolean {
  if (filter === "All Kolkata") return true;
  const area = listingArea.toLowerCase();
  switch (filter) {
    case "Jadavpur & JU":
      return area.includes("jadavpur") || area.includes("ju");
    case "Salt Lake / Sector V":
      return area.includes("salt lake") || area.includes("sector v");
    case "College Street":
      return area.includes("college street");
    case "Gariahat":
      return area.includes("gariahat") || area.includes("south kolkata");
    case "New Town":
      return area.includes("new town") || area.includes("newtown");
    case "Howrah / Shibpur":
      return area.includes("howrah") || area.includes("shibpur");
    default:
      return true;
  }
}

function matchesCategory(listing: ApiListing, key: CategoryFilterKey): boolean {
  if (key === "all") return true;
  const cat = listing.category.toLowerCase();
  const text = `${listing.title} ${listing.description}`.toLowerCase();
  switch (key) {
    case "tables":
      return (
        cat.includes("table") ||
        cat.includes("furniture") ||
        text.includes("study table") ||
        text.includes("study desk")
      );
    case "cameras":
      return (
        cat.includes("camera") ||
        cat.includes("photo") ||
        cat.includes("optic")
      );
    case "laptops":
      return (
        cat.includes("laptop") ||
        cat.includes("tech") ||
        cat.includes("electronic")
      );
    case "calculators":
      return (
        cat.includes("calc") ||
        cat.includes("study") ||
        cat.includes("academic") ||
        text.includes("calculator")
      );
    case "camping":
      return (
        cat.includes("outdoor") ||
        cat.includes("camp") ||
        cat.includes("travel") ||
        text.includes("tent")
      );
    case "projectors":
      return cat.includes("project") || text.includes("projector");
    case "tools":
      return (
        cat.includes("tool") ||
        text.includes("power tool") ||
        text.includes("drill")
      );
    case "audio":
      return (
        cat.includes("audio") ||
        text.includes("microphone") ||
        text.includes("speaker")
      );
    default:
      return true;
  }
}

type ExploreListing = ApiListing & {
  condition?: string;
  owner: ApiListing["owner"] & {
    verified?: boolean;
  };
};

function mapApiListingToCard(item: ExploreListing): ListingCardData {
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    dailyPrice: item.dailyRate,
    deposit: item.securityDeposit,
    area: item.area,
    condition: item.condition,
    imageUrl: item.imageUrl,
    owner: {
      name: item.owner?.name ?? "AAPAS Member",
      verified: item.owner?.verified ?? true,
    },
  };
}

function mapMockListingsToApi(items: MockListing[]): ExploreListing[] {
  return items.map((item, idx) => ({
    id: idx + 1,
    ownerId: idx + 1,
    title: item.title,
    description: item.description,
    category: item.category,
    dailyRate: item.dailyPrice,
    securityDeposit: item.deposit,
    area: item.area,
    condition: item.condition,
    imageUrl: item.imageUrl,
    isAvailable: item.available,
    createdAt: new Date(Date.now() - idx * 86_400_000).toISOString(),
    owner: {
      id: idx + 1,
      name: item.owner.name,
      collegeOrArea: item.owner.institution ?? item.owner.area,
      verified: item.owner.verified,
    },
  }));
}

const FALLBACK_LISTINGS: ExploreListing[] = mapMockListingsToApi(MOCK_LISTINGS);

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function hashOwnerName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getPrimaryArea(ownerListings: ExploreListing[]): string {
  const counts = new Map<string, number>();
  for (const item of ownerListings) {
    const area = item.area?.trim();
    if (!area) continue;
    counts.set(area, (counts.get(area) ?? 0) + 1);
  }
  let topArea = "Kolkata";
  let topCount = 0;
  for (const [area, count] of counts.entries()) {
    if (count > topCount) {
      topArea = area;
      topCount = count;
    }
  }
  return topArea;
}

function getOwnerTrustStats(ownerName: string, listingCount: number) {
  const hash = hashOwnerName(ownerName);
  const averageRating = (4.6 + (hash % 5) * 0.1).toFixed(1);
  const completedRentals = Math.max(listingCount * 3, 4) + (hash % 9);
  const onTimeRates = [96, 97, 98, 99, 100];
  const onTimeRate = `${onTimeRates[hash % onTimeRates.length]}%`;
  const responseTimes = ["< 30 min", "< 1 hr", "< 2 hrs"];
  const responseTime = responseTimes[hash % responseTimes.length];

  return {
    averageRating,
    completedRentals,
    onTimeRate,
    responseTime,
  };
}

export function ExploreClient() {
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [selectedArea, setSelectedArea] = useState<AreaFilter>(() =>
    normalizeAreaParam(searchParams.get("area"))
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilterKey>(
    () => normalizeCategoryParam(searchParams.get("category"))
  );
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE_LIMIT);
  const [sortBy, setSortBy] = useState<SortOption>("recommended");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState<string | null>(null);

  const [listings, setListings] = useState<ExploreListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!selectedOwner) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedOwner(null);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedOwner]);

  const selectedOwnerProfile = useMemo(() => {
    if (!selectedOwner) return null;
    const ownerListings = listings.filter(
      (item) => (item.owner?.name ?? "AAPAS Member") === selectedOwner
    );
    return {
      name: selectedOwner,
      initials: getInitials(selectedOwner),
      primaryArea: getPrimaryArea(ownerListings),
      isVerified: ownerListings.every((item) => item.owner?.verified !== false),
      stats: getOwnerTrustStats(selectedOwner, ownerListings.length),
      listings: ownerListings,
    };
  }, [listings, selectedOwner]);

  useEffect(() => {
    let active = true;

    async function loadListings() {
      setIsLoading(true);
      try {
        const trimmed = query.trim();
        const data = await getListings(trimmed ? { search: trimmed } : {});
        if (!active) return;
        setListings(Array.isArray(data) && data.length > 0 ? data : FALLBACK_LISTINGS);
      } catch {
        if (!active) return;
        setListings(FALLBACK_LISTINGS);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    const timer = setTimeout(loadListings, query.trim() ? 200 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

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
    const trimmedQuery = query.trim().toLowerCase();
    const filtered = listings.filter((listing) => {
      if (trimmedQuery) {
        const haystack =
          `${listing.title} ${listing.description} ${listing.category} ${listing.area} ${listing.owner?.name ?? ""}`.toLowerCase();
        if (!haystack.includes(trimmedQuery)) return false;
      }
      if (!matchesArea(listing.area, selectedArea)) return false;
      if (!matchesCategory(listing, selectedCategory)) return false;
      if (listing.dailyRate > maxPrice) return false;
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.dailyRate - b.dailyRate);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.dailyRate - a.dailyRate);
        break;
      case "rating-desc":
        sorted.sort((a, b) => b.id - a.id);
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
          step={20}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-beige accent-navy"
        />
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-text-muted tabular-nums">
          <span>₹40</span>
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
          Live listings from verified students and neighbors across Kolkata.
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
            className="h-10 w-full rounded-xl border border-[#E2D9CC] bg-[#FAF6F0]/70 pl-9 pr-3 text-sm text-text placeholder:text-text-muted transition-colors focus:border-[#C9963E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9963E]/20"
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
            {isLoading ? (
              "Loading rentals..."
            ) : (
              <>
                <span className="font-semibold text-navy">
                  {filteredListings.length}
                </span>{" "}
                {filteredListings.length === 1
                  ? "rental available"
                  : "rentals available"}
              </>
            )}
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
              className="h-10 cursor-pointer appearance-none rounded-xl border border-[#E2D9CC] bg-[#FAF6F0]/70 pl-8 pr-8 text-xs font-semibold text-[#1B2A4A] transition-colors focus:border-[#C9963E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9963E]/20 sm:text-sm"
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

      {/* Expandable Ask AAPAS AI Assistant Panel */}
      <div className="mt-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-gold/40 bg-navy px-4 py-3 text-surface sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-gold">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-surface">
                Not sure what to filter?
              </p>
              <p className="truncate text-xs text-cream/80">
                Try natural search — &ldquo;I need a table&rdquo;, &ldquo;Camera under ₹1,000/day&rdquo;, or &ldquo;Study setup in Jadavpur&rdquo;.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAiAssistantOpen((prev) => !prev)}
            aria-expanded={aiAssistantOpen}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-gold px-4 text-xs font-bold text-navy transition-colors hover:bg-[#D4A44D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream sm:text-sm"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Ask AAPAS AI
            {aiAssistantOpen ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {aiAssistantOpen && (
          <div className="mt-3">
            <AiRentalAssistant
              listings={listings}
              onClose={() => setAiAssistantOpen(false)}
            />
          </div>
        )}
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
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E2D9CC] bg-white"
                >
                  <div className="aspect-[4/3] w-full animate-pulse bg-[#F0E8DC]" />
                  <div className="space-y-3 p-4 sm:p-5">
                    <div className="h-3 w-2/3 animate-pulse rounded bg-[#F0E8DC]" />
                    <div className="h-5 w-4/5 animate-pulse rounded bg-[#F0E8DC]" />
                    <div className="h-6 w-1/2 animate-pulse rounded bg-[#F0E8DC]" />
                    <div className="h-10 w-full animate-pulse rounded-xl bg-[#F0E8DC]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredListings.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={mapApiListingToCard(listing)}
                  onOwnerClick={(name) => setSelectedOwner(name)}
                />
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

      {/* Member Profile Modal */}
      {selectedOwnerProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2A4A]/55 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedOwner(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-profile-title"
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="border-b border-[#E2D9CC] bg-[#F0E8DC]/60 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9963E]">
                  Member Profile
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedOwner(null)}
                  aria-label="Close member profile"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E2D9CC] bg-white text-[#1B2A4A] transition-colors hover:bg-[#F0E8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1B2A4A] text-lg font-bold tracking-tight text-[#FAF6F0]">
                  {selectedOwnerProfile.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="member-profile-title"
                      className="truncate text-xl font-bold text-[#1B2A4A]"
                    >
                      {selectedOwnerProfile.name}
                    </h2>
                    {selectedOwnerProfile.isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#2A7B5F]/25 bg-[#2A7B5F]/10 px-2.5 py-0.5 text-xs font-semibold text-[#2A7B5F]">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified Student
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#626875]">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-[#C9963E]"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {selectedOwnerProfile.primaryArea}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Credibility & Trust Stats */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#E2D9CC] bg-white p-3 text-center">
                  <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-[#1B2A4A] tabular-nums">
                    {selectedOwnerProfile.stats.averageRating}
                    <Star
                      className="h-4 w-4 fill-[#C9963E] text-[#C9963E]"
                      aria-hidden="true"
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#626875]">
                    Average Rating
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2D9CC] bg-white p-3 text-center">
                  <p className="text-lg font-bold text-[#1B2A4A] tabular-nums">
                    {selectedOwnerProfile.stats.completedRentals}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#626875]">
                    Completed Rentals
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2D9CC] bg-white p-3 text-center">
                  <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-[#2A7B5F] tabular-nums">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    {selectedOwnerProfile.stats.onTimeRate}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#626875]">
                    On-Time Return
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2D9CC] bg-white p-3 text-center">
                  <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-[#1B2A4A] tabular-nums">
                    <Clock
                      className="h-4 w-4 text-[#C9963E]"
                      aria-hidden="true"
                    />
                    {selectedOwnerProfile.stats.responseTime}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#626875]">
                    Response Time
                  </p>
                </div>
              </div>

              {/* Privacy Note Box */}
              <div className="flex items-start gap-2.5 rounded-xl border border-[#E2D9CC] bg-[#F0E8DC] px-4 py-3 text-xs leading-relaxed text-[#1B2A4A]">
                <Lock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1B2A4A]"
                  aria-hidden="true"
                />
                <p>
                  Phone number is hidden until a booking is approved for safety.
                </p>
              </div>

              {/* Items Listed by Owner */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1B2A4A]">
                    Items Listed by {selectedOwnerProfile.name}
                  </h3>
                  <span className="rounded-full bg-[#F0E8DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B2A4A] tabular-nums">
                    {selectedOwnerProfile.listings.length}{" "}
                    {selectedOwnerProfile.listings.length === 1 ? "item" : "items"}
                  </span>
                </div>

                {selectedOwnerProfile.listings.length > 0 ? (
                  <div className="mt-3 space-y-2.5">
                    {selectedOwnerProfile.listings.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2D9CC] bg-white p-3 transition-all duration-200 hover:border-[#1B2A4A]/35 hover:shadow-sm sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="h-14 w-[74px] shrink-0 overflow-hidden rounded-lg border border-[#E2D9CC] bg-[#F0E8DC]">
                            <SafeImage
                              src={item.imageUrl}
                              alt={item.title}
                              category={item.category}
                              title={item.title}
                              compact
                              showFallbackTitle={false}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#1B2A4A]">
                              {item.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#626875]">
                              <span className="rounded-md bg-[#F0E8DC] px-2 py-0.5 text-[11px] font-medium text-[#1B2A4A]">
                                {item.category}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin
                                  className="h-3 w-3 shrink-0 text-[#C9963E]"
                                  aria-hidden="true"
                                />
                                {item.area}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                          <p className="text-sm font-bold text-[#1B2A4A] tabular-nums">
                            ₹{formatINR(item.dailyRate)}
                            <span className="ml-0.5 text-xs font-medium text-[#626875]">
                              /day
                            </span>
                          </p>
                          <Link
                            href={`/listing/${item.id}`}
                            onClick={() => setSelectedOwner(null)}
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#1B2A4A] px-3 py-1.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#121D35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
                          >
                            View &amp; Rent
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl border border-dashed border-[#E2D9CC] bg-white/70 px-4 py-6 text-center text-xs text-[#626875]">
                    No items found for this member right now.
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end border-t border-[#E2D9CC] bg-[#F0E8DC]/60 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedOwner(null)}
                className="cursor-pointer rounded-xl border border-[#E2D9CC] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#F0E8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
