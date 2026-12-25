"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Search } from "lucide-react";
import { KOLKATA_AREAS } from "@/lib/mock-data";

export function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All Kolkata");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();

    const trimmedQuery = query.trim();
    if (trimmedQuery) params.set("q", trimmedQuery);
    if (area && area !== "All Kolkata") params.set("area", area);
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);

    const search = params.toString();
    router.push(search ? `/explore?${search}` : "/explore");
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search rentals in Kolkata"
      className="rounded-2xl border border-[#E2D9CC] bg-white p-2.5 shadow-[0_10px_30px_-14px_rgba(27,42,74,0.14)] transition-shadow duration-200 focus-within:border-[#C9963E]/60 focus-within:shadow-[0_12px_32px_-14px_rgba(27,42,74,0.18)] sm:p-3"
    >
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12 md:items-center md:gap-0">
        {/* Keyword input */}
        <div className="relative md:col-span-4 md:border-r md:border-border md:pr-3">
          <label htmlFor="search-keyword" className="sr-only">
            What do you need?
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            id="search-keyword"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you need?"
            className="h-11 w-full rounded-xl bg-transparent pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/20 md:rounded-lg"
          />
        </div>

        {/* Kolkata area dropdown */}
        <div className="relative md:col-span-3 md:border-r md:border-border md:px-3">
          <label htmlFor="search-area" className="sr-only">
            Kolkata area
          </label>
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold md:left-6"
            aria-hidden="true"
          />
          <select
            id="search-area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="h-11 w-full cursor-pointer appearance-none rounded-xl bg-transparent pl-9 pr-6 text-sm font-medium text-text focus:outline-none focus:ring-2 focus:ring-navy/20 md:rounded-lg"
          >
            <option value="All Kolkata">All Kolkata</option>
            {KOLKATA_AREAS.map((hub) => (
              <option key={hub} value={hub}>
                {hub}
              </option>
            ))}
          </select>
        </div>

        {/* Date range inputs */}
        <div className="grid grid-cols-2 gap-2 md:col-span-3 md:px-3">
          <div className="relative">
            <label htmlFor="search-from" className="sr-only">
              Start date
            </label>
            <Calendar
              className="pointer-events-none absolute left-2.5 top-1/2 hidden h-3.5 w-3.5 -translate-y-1/2 text-text-muted sm:block"
              aria-hidden="true"
            />
            <input
              id="search-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="Start date"
              className="h-11 w-full rounded-xl border border-border bg-cream/60 px-2.5 text-xs text-text focus:outline-none focus:ring-2 focus:ring-navy/20 sm:pl-8 md:border-transparent md:bg-transparent md:px-2 md:pl-7"
            />
          </div>
          <div className="relative">
            <label htmlFor="search-to" className="sr-only">
              End date
            </label>
            <Calendar
              className="pointer-events-none absolute left-2.5 top-1/2 hidden h-3.5 w-3.5 -translate-y-1/2 text-text-muted sm:block"
              aria-hidden="true"
            />
            <input
              id="search-to"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="End date"
              className="h-11 w-full rounded-xl border border-border bg-cream/60 px-2.5 text-xs text-text focus:outline-none focus:ring-2 focus:ring-navy/20 sm:pl-8 md:border-transparent md:bg-transparent md:px-2 md:pl-7"
            />
          </div>
        </div>

        {/* Submit button */}
        <div className="md:col-span-2 md:pl-2">
          <button
            type="submit"
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-navy px-4 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Search Rentals
          </button>
        </div>
      </div>
    </form>
  );
}
