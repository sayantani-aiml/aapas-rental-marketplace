import type { Metadata } from "next";
import { AuthClient } from "@/components/AuthClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Sign In / Join — AAPAS Kolkata",
  description:
    "Sign in or create your AAPAS account to rent and lend verified gear across Kolkata.",
};

export default function AuthPage() {
  return (
    <div className="flex min-h-screen flex-col bg-cream text-text">
      <Navbar />
      <main className="relative z-0 w-full flex-1">
        <AuthClient />
      </main>
      <Footer />
    </div>
  );
}
