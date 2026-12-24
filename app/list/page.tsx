import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/Footer";
import { ListItemForm } from "@/components/ListItemForm";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "List an Item — AAPAS Kolkata",
  description:
    "Share idle cameras, laptops, calculators, projectors, or camping gear with verified neighbors in Kolkata.",
};

export default function ListItemPage() {
  return (
    <div className="flex min-h-full flex-col bg-cream text-text">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mb-6">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-navy"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Explore Rentals
            </Link>

            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
              Zero Listing Fee · Kolkata Pilot
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              List an Item
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-text-muted sm:text-base">
              Turn idle gear into pocket money. Add details, set a fair daily
              rate in ₹, and preview how your listing will look to borrowers.
            </p>
          </div>

          <ListItemForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
