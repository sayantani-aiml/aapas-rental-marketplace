import { Suspense } from "react";
import type { Metadata } from "next";
import { ExploreClient } from "@/components/ExploreClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { MOCK_LISTINGS } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Explore Rentals — AAPAS Kolkata",
  description:
    "Browse verified cameras, laptops, calculators, projectors, and camping gear across Kolkata.",
};

function ExploreFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-beige" />
      <div className="mt-3 h-4 w-80 animate-pulse rounded-lg bg-beige/80" />
      <div className="mt-6 h-16 w-full animate-pulse rounded-2xl bg-surface border border-border" />
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-80 animate-pulse rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <div className="flex min-h-full flex-col bg-cream text-text">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<ExploreFallback />}>
          <ExploreClient listings={MOCK_LISTINGS} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
