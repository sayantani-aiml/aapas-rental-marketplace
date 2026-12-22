"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Calendar,
  Clock,
  IndianRupee,
  MapPin,
  Package,
  Plus,
} from "lucide-react";

type RentalStatus =
  | "PENDING"
  | "APPROVED"
  | "ACTIVE"
  | "RETURNED"
  | "REJECTED"
  | "CANCELLED";

interface BorrowingItem {
  id: string;
  title: string;
  ownerName: string;
  area: string;
  dateRange: string;
  totalPrice: number;
  deposit: number;
  status: RentalStatus;
}

interface LendingRequest {
  id: string;
  title: string;
  borrowerName: string;
  borrowerInstitution: string;
  dateRange: string;
  totalPrice: number;
  deposit: number;
  status: RentalStatus;
}

const INITIAL_BORROWINGS: BorrowingItem[] = [
  {
    id: "brw-1",
    title: 'MacBook Pro 14" M2',
    ownerName: "Ananya Sen",
    area: "Jadavpur & JU",
    dateRange: "24 Dec – 26 Dec",
    totalPrice: 3000,
    deposit: 8000,
    status: "PENDING",
  },
  {
    id: "brw-2",
    title: "Quechua 4-Person Tent",
    ownerName: "Sneha Roy",
    area: "Gariahat",
    dateRange: "27 Dec – 29 Dec",
    totalPrice: 900,
    deposit: 1500,
    status: "APPROVED",
  },
  {
    id: "brw-3",
    title: "Casio fx-991EX Scientific Calculator",
    ownerName: "Ritwik Mukherjee",
    area: "College Street",
    dateRange: "20 Dec – 23 Dec",
    totalPrice: 150,
    deposit: 300,
    status: "ACTIVE",
  },
  {
    id: "brw-4",
    title: "DSLR Tripod",
    ownerName: "Priyadarshini Das",
    area: "Jadavpur & JU",
    dateRange: "10 Dec – 12 Dec",
    totalPrice: 300,
    deposit: 500,
    status: "RETURNED",
  },
];

const INITIAL_LENDING_REQUESTS: LendingRequest[] = [
  {
    id: "lnd-1",
    title: "Sony Alpha A7III",
    borrowerName: "Sourav Basu",
    borrowerInstitution: "Jadavpur University",
    dateRange: "26 Dec – 28 Dec",
    totalPrice: 2400,
    deposit: 5000,
    status: "PENDING",
  },
  {
    id: "lnd-2",
    title: "Epson Projector",
    borrowerName: "Megha Chakraborty",
    borrowerInstitution: "Presidency University",
    dateRange: "25 Dec – 26 Dec",
    totalPrice: 700,
    deposit: 2500,
    status: "APPROVED",
  },
  {
    id: "lnd-3",
    title: "Sony Alpha A7III",
    borrowerName: "Rohan Dutta",
    borrowerInstitution: "Techno Main Salt Lake",
    dateRange: "21 Dec – 23 Dec",
    totalPrice: 2400,
    deposit: 5000,
    status: "ACTIVE",
  },
  {
    id: "lnd-4",
    title: "Epson Projector",
    borrowerName: "Ishita Banerjee",
    borrowerInstitution: "Salt Lake / Sector V",
    dateRange: "08 Dec – 10 Dec",
    totalPrice: 1400,
    deposit: 2500,
    status: "RETURNED",
  },
];

const STATUS_STYLES: Record<RentalStatus, string> = {
  PENDING: "border-gold/35 bg-[#FBF4E6] text-[#8F6520]",
  APPROVED: "border-slate-blue/25 bg-[#EBF0F7] text-slate-blue",
  ACTIVE: "border-verified/30 bg-[#E6F3EE] text-verified",
  RETURNED: "border-border bg-beige text-text-muted",
  REJECTED: "border-red-200 bg-red-50 text-red-700",
  CANCELLED: "border-border bg-cream text-text-muted",
};

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

export function DashboardClient() {
  const [activeTab, setActiveTab] = useState<"borrowing" | "lending">(
    "borrowing"
  );
  const [borrowings, setBorrowings] =
    useState<BorrowingItem[]>(INITIAL_BORROWINGS);
  const [lendingRequests, setLendingRequests] = useState<LendingRequest[]>(
    INITIAL_LENDING_REQUESTS
  );

  const stats = useMemo(() => {
    const activeRentals =
      borrowings.filter((item) => item.status === "ACTIVE").length +
      lendingRequests.filter((item) => item.status === "ACTIVE").length;

    const pendingRequests =
      borrowings.filter((item) => item.status === "PENDING").length +
      lendingRequests.filter((item) => item.status === "PENDING").length;

    const totalEarned = lendingRequests
      .filter((item) => item.status === "RETURNED" || item.status === "ACTIVE")
      .reduce((sum, item) => sum + item.totalPrice, 0);

    return { activeRentals, pendingRequests, totalEarned };
  }, [borrowings, lendingRequests]);

  function cancelBorrowRequest(id: string) {
    setBorrowings((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "CANCELLED" } : item
      )
    );
  }

  function updateLendingStatus(id: string, nextStatus: RentalStatus) {
    setLendingRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status: nextStatus } : req))
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Compact User Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-base font-bold text-surface">
            AC
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-navy sm:text-2xl">
                Arjun Chatterjee
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-verified/25 bg-[#E6F3EE] px-2.5 py-0.5 text-xs font-semibold text-verified">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified Student
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-beige px-2.5 py-0.5 font-medium text-navy">
                <MapPin className="h-3 w-3 text-gold" aria-hidden="true" />
                Salt Lake / Sector V
              </span>
              <span>Techno Main Salt Lake · Member since 2024</span>
            </div>
          </div>
        </div>

        <Link
          href="/list"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          List an Item
        </Link>
      </div>

      {/* Summary Stat Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Active Rentals
            </p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-beige text-navy">
              <Package className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-bold text-navy tabular-nums">
            {stats.activeRentals}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Currently out across Kolkata
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Pending Requests
            </p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF4E6] text-gold">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-bold text-navy tabular-nums">
            {stats.pendingRequests}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Waiting for confirmation
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Total Earned
            </p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F3EE] text-verified">
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-bold text-navy tabular-nums">
            ₹{formatINR(stats.totalEarned)}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            From active &amp; completed lends
          </p>
        </div>
      </div>

      {/* Main Tabs */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="mt-8 flex items-center gap-2 border-b border-border pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "borrowing"}
          onClick={() => setActiveTab("borrowing")}
          className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
            activeTab === "borrowing"
              ? "bg-navy text-surface"
              : "border border-border bg-surface text-text-muted hover:bg-beige hover:text-navy"
          }`}
        >
          Borrowing ({borrowings.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "lending"}
          onClick={() => setActiveTab("lending")}
          className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
            activeTab === "lending"
              ? "bg-navy text-surface"
              : "border border-border bg-surface text-text-muted hover:bg-beige hover:text-navy"
          }`}
        >
          Lending ({lendingRequests.length})
        </button>
      </div>

      {/* Tab Content: Borrowing */}
      {activeTab === "borrowing" && (
        <div role="tabpanel" aria-label="Borrowing" className="mt-5 space-y-3">
          {borrowings.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-base font-bold text-navy">
                    {item.title}
                  </h2>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${STATUS_STYLES[item.status]}`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  <span>Owner: {item.ownerName}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    {item.area}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.dateRange}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                <div className="text-left sm:text-right">
                  <p className="text-lg font-bold text-navy tabular-nums">
                    ₹{formatINR(item.totalPrice)}
                  </p>
                  <p className="text-[11px] text-text-muted tabular-nums">
                    + ₹{formatINR(item.deposit)} refundable deposit
                  </p>
                </div>

                {item.status === "PENDING" && (
                  <button
                    type="button"
                    onClick={() => cancelBorrowRequest(item.id)}
                    className="cursor-pointer rounded-xl border border-border bg-cream px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:bg-beige"
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab Content: Lending */}
      {activeTab === "lending" && (
        <div role="tabpanel" aria-label="Lending" className="mt-5 space-y-3">
          {lendingRequests.map((req) => (
            <div
              key={req.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-base font-bold text-navy">{req.title}</h2>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${STATUS_STYLES[req.status]}`}
                  >
                    {req.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  <span>Borrower: {req.borrowerName}</span>
                  <span>{req.borrowerInstitution}</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {req.dateRange}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                <div className="text-left sm:text-right">
                  <p className="text-lg font-bold text-navy tabular-nums">
                    ₹{formatINR(req.totalPrice)}
                  </p>
                  <p className="text-[11px] text-text-muted tabular-nums">
                    ₹{formatINR(req.deposit)} deposit
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {req.status === "PENDING" && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateLendingStatus(req.id, "APPROVED")}
                        className="cursor-pointer rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-navy-hover"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateLendingStatus(req.id, "REJECTED")}
                        className="cursor-pointer rounded-xl border border-border bg-cream px-3.5 py-2 text-xs font-semibold text-text transition-colors hover:bg-beige"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {req.status === "APPROVED" && (
                    <button
                      type="button"
                      onClick={() => updateLendingStatus(req.id, "ACTIVE")}
                      className="cursor-pointer rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-navy-hover"
                    >
                      Mark Handed Over
                    </button>
                  )}

                  {req.status === "ACTIVE" && (
                    <button
                      type="button"
                      onClick={() => updateLendingStatus(req.id, "RETURNED")}
                      className="cursor-pointer rounded-xl bg-verified px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-verified/90"
                    >
                      Mark Returned
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
