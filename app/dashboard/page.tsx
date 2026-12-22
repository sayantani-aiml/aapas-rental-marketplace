import type { Metadata } from "next";
import { DashboardClient } from "@/components/DashboardClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Dashboard — AAPAS Kolkata",
  description:
    "Track your borrowing requests, lending approvals, and Kolkata rental earnings.",
};

export default function DashboardPage() {
  return (
    <div className="flex min-h-full flex-col bg-cream text-text">
      <Navbar />
      <main className="flex-1">
        <DashboardClient />
      </main>
      <Footer />
    </div>
  );
}
