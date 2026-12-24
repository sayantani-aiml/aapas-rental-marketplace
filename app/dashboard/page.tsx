import type { Metadata } from "next";
import { DashboardClient } from "@/components/DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard — AAPAS Kolkata",
  description:
    "Track your borrowing requests, lending approvals, and Kolkata rental earnings.",
};

export default function DashboardPage() {
  return <DashboardClient />;
}
