import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { CheckoutClient } from "@/components/CheckoutClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { MOCK_LISTINGS, type Listing } from "@/lib/mock-data";

interface CheckoutPageProps {
  params: Promise<{ id: string }>;
}

function safeDecodeParam(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

function findListingByParam(rawId: string): Listing | undefined {
  const decodedId = safeDecodeParam(rawId);
  if (!decodedId) return undefined;

  const lowerId = decodedId.toLowerCase();

  // 1. Match by exact or case-insensitive id (or optional slug if present)
  const directMatch = MOCK_LISTINGS.find((item) => {
    if (String(item.id) === decodedId) return true;
    if (String(item.id).toLowerCase() === lowerId) return true;
    const maybeSlug = (item as Listing & { slug?: string | number }).slug;
    if (maybeSlug !== undefined && String(maybeSlug) === decodedId) {
      return true;
    }
    return false;
  });
  if (directMatch) return directMatch;

  // 2. Match 1-based numeric ID used by ExploreClient's mapped mock listings (idx + 1)
  if (/^\d+$/.test(decodedId)) {
    const index = Number.parseInt(decodedId, 10) - 1;
    if (index >= 0 && index < MOCK_LISTINGS.length) {
      return MOCK_LISTINGS[index];
    }
  }

  return undefined;
}
export const dynamic = "force-dynamic";
export const instant = false;
export async function generateMetadata({
  params,
}: CheckoutPageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = findListingByParam(id);

  if (!listing) {
    return {
      title: "Checkout — Listing Not Found | AAPAS",
    };
  }

  return {
    title: `Checkout: ${listing.title} | AAPAS`,
    description: `Complete your rental checkout for ${listing.title} in ${listing.area}.`,
  };
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { id } = await params;
  const listing = findListingByParam(id);

  return (
    <div className="flex min-h-full flex-col bg-[#FAF6F0] text-[#1E2430]">
      <Navbar />

      <main className="flex-1">
        {listing ? (
          <CheckoutClient listing={listing} />
        ) : (
          <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E2D9CC] bg-[#F0E8DC] text-[#1B2A4A]">
              <PackageSearch className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-heading text-2xl font-bold text-[#1B2A4A]">
              Listing not found
            </h1>
            <p className="mt-2 text-sm text-[#626875]">
              We couldn&apos;t find the item you&apos;re trying to rent. It may
              have been removed or the link might be incorrect.
            </p>
            <Link
              href="/explore"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#121D35]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Explore Rentals
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
