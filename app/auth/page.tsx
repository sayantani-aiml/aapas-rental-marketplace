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
    <div className="flex min-h-full flex-col bg-cream text-text">
      <Navbar />
      <main className="flex flex-1 items-center justify-center">
        <AuthClient />
      </main>
      <Footer />
    </div>
  );
}
