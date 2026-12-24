import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { RequestsClient } from "@/components/RequestsClient";

export const metadata: Metadata = {
  title: "Item Requests • Needs Board — AAPAS Kolkata",
  description:
    "Post items you need to rent and receive verified offers with photos from Kolkata students and neighbors.",
};

export default function RequestsPage() {
  return (
    <div className="flex min-h-full flex-col bg-cream text-text">
      <Navbar />
      <main className="flex-1">
        <RequestsClient />
      </main>
      <Footer />
    </div>
  );
}
