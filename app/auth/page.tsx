import type { Metadata } from "next";
import { AuthClient } from "@/components/AuthClient";

export const metadata: Metadata = {
  title: "Sign In / Join — AAPAS Kolkata",
  description:
    "Sign in or create your AAPAS account to rent and lend verified gear across Kolkata.",
};

export default function AuthPage() {
  return (
    <div className="flex w-full items-center justify-center px-4 py-12">
      <AuthClient />
    </div>
  );
}
