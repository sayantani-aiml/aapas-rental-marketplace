import type { Metadata } from "next";
import { RequestsClient } from "@/components/RequestsClient";

export const metadata: Metadata = {
  title: "Item Requests • Needs Board — AAPAS Kolkata",
  description:
    "Post items you need to rent and receive verified offers with photos from Kolkata students and neighbors.",
};

export default function RequestsPage() {
  return <RequestsClient />;
}
