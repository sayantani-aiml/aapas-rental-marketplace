"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  LayoutDashboard,
  Loader2,
  Lock,
  MapPin,
  Phone,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Listing } from "@/lib/mock-data";

const UPI_ID = "aapas.rentals@okhdfcbank";
const STORAGE_KEY = "aapas_demo_bookings";

type PaymentMethod = "upi" | "card" | "cash";

export interface SavedDemoBooking {
  bookingId: string;
  listingId: string;
  listingTitle: string;
  category: string;
  area: string;
  ownerName: string;
  ownerPhone: string;
  startDate: string;
  endDate: string;
  days: number;
  dailyPrice: number;
  rentalSubtotal: number;
  deposit: number;
  trustFee: number;
  totalPaid: number;
  paymentMethod: PaymentMethod;
  pickupNote: string;
  createdAt: string;
}

interface CheckoutClientProps {
  listing: Listing;
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDefaultDates(): { start: string; end: string } {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() + 1);
  const end = new Date(start);
  end.setDate(start.getDate() + 2);
  return {
    start: toDateInputValue(start),
    end: toDateInputValue(end),
  };
}

function calculateDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 1;
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getMockOwnerPhone(ownerId: string): string {
  const phoneMap: Record<string, string> = {
    "usr-arjun": "+91 98301 45210",
    "usr-ananya": "+91 98314 78205",
    "usr-ritwik": "+91 90071 33492",
    "usr-sneha": "+91 98306 61940",
    "usr-dev": "+91 91632 54018",
    "usr-priya": "+91 98741 20933",
    "usr-sourav": "+91 94321 88714",
    "usr-moumita": "+91 98309 11267",
    "usr-subhankar": "+91 80172 49305",
    "usr-tania": "+91 98300 74512",
    "usr-ayan": "+91 90512 66820",
    "usr-shreya": "+91 98365 39104",
  };
  return phoneMap[ownerId] ?? "+91 98301 45210";
}

function generateBookingId(): string {
  const year = new Date().getFullYear();
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `AAP-${year}-${suffix}`;
}

function buildQrMatrix(seed: string, size = 25): boolean[][] {
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const placeFinder = (rowOffset: number, colOffset: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = rowOffset + r;
        const cc = colOffset + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          grid[rr][cc] = false;
        } else {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[rr][cc] = isBorder || isCore;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    grid[6][i] = i % 2 === 0;
    reserved[i][6] = true;
    grid[i][6] = i % 2 === 0;
  }

  // Alignment pattern (version 2 style)
  const alignCenter = size - 7;
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const rr = alignCenter + r;
      const cc = alignCenter + c;
      reserved[rr][cc] = true;
      const isOuter = Math.abs(r) === 2 || Math.abs(c) === 2;
      const isCenter = r === 0 && c === 0;
      grid[rr][cc] = isOuter || isCenter;
    }
  }

  // Deterministic pseudo-random fill for data modules
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const nextBit = (r: number, c: number) => {
    let x = hash ^ Math.imul(r + 17, 73856093) ^ Math.imul(c + 31, 19349663);
    x ^= x >>> 13;
    x = Math.imul(x, 0x5bd1e995);
    x ^= x >>> 15;
    return (x & 1) === 1;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) {
        grid[r][c] = nextBit(r, c);
      }
    }
  }

  return grid;
}

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label: string;
  color?: string;
}

function QrCodeSvg({
  value,
  size = 180,
  label,
  color = "#1B2A4A",
}: QrCodeSvgProps) {
  const modules = 25;
  const matrix = useMemo(() => buildQrMatrix(value, modules), [value]);
  const cellSize = 4;
  const quietZone = 8;
  const viewBoxSize = modules * cellSize + quietZone * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="block rounded-lg bg-white"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={quietZone + c * cellSize}
              y={quietZone + r * cellSize}
              width={cellSize}
              height={cellSize}
              fill={color}
            />
          ) : null
        )
      )}
    </svg>
  );
}

function getPaymentMethodLabel(method: PaymentMethod): string {
  if (method === "upi") return "UPI / QR Scan";
  if (method === "card") return "Card (Demo)";
  return "Cash at Pickup";
}

function saveBookingToStorage(booking: SavedDemoBooking) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const existing: SavedDemoBooking[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((b) => b.bookingId !== booking.bookingId);
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([booking, ...filtered])
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function CheckoutClient({ listing }: CheckoutClientProps) {
  const [startDate, setStartDate] = useState<string>(
    () => getDefaultDates().start
  );
  const [endDate, setEndDate] = useState<string>(() => getDefaultDates().end);
  const [pickupNote, setPickupNote] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [confirmedBooking, setConfirmedBooking] =
    useState<SavedDemoBooking | null>(null);

  const days = useMemo(
    () => calculateDays(startDate, endDate),
    [startDate, endDate]
  );

  const rentalSubtotal = listing.dailyPrice * days;
  const trustFee = 0;
  const totalPayable = rentalSubtotal + listing.deposit + trustFee;
  const ownerPhone = useMemo(
    () => getMockOwnerPhone(listing.owner.id),
    [listing.owner.id]
  );

  const upiPayload = `upi://pay?pa=${UPI_ID}&pn=AAPAS%20Rentals&am=${totalPayable}&cu=INR&tn=${encodeURIComponent(
    listing.title
  )}`;

  const handleStartDateChange = (nextStart: string) => {
    setStartDate(nextStart);
    if (!nextStart) return;
    const start = new Date(`${nextStart}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(end.getTime()) || end <= start) {
      const adjusted = new Date(start);
      adjusted.setDate(start.getDate() + 1);
      setEndDate(toDateInputValue(adjusted));
    }
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    }
  };

  const handleConfirmBooking = () => {
    if (isVerifying) return;
    setIsVerifying(true);

    window.setTimeout(() => {
      const now = new Date();
      const timestamp = now.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      const booking: SavedDemoBooking = {
        bookingId: generateBookingId(),
        listingId: listing.id,
        listingTitle: listing.title,
        category: listing.category,
        area: listing.area,
        ownerName: listing.owner.name,
        ownerPhone,
        startDate,
        endDate,
        days,
        dailyPrice: listing.dailyPrice,
        rentalSubtotal,
        deposit: listing.deposit,
        trustFee,
        totalPaid: totalPayable,
        paymentMethod,
        pickupNote:
          pickupNote.trim() || `Pickup near ${listing.area}`,
        createdAt: timestamp,
      };

      saveBookingToStorage(booking);
      setConfirmedBooking(booking);
      setIsVerifying(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 800);
  };

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Top confirmation banner */}
        <div className="rounded-2xl border border-[#2A7B5F]/30 bg-[#FFFFFF] p-6 shadow-xs sm:p-8 print:border-[#E2D9CC] print:shadow-none">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E2D9CC] pb-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#2A7B5F]/12 text-[#2A7B5F]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2A7B5F]">
                  Booking Confirmed • Payment Receipt
                </p>
                <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#1B2A4A] sm:text-3xl">
                  You&apos;re all set, Kolkata!
                </h1>
                <p className="mt-1 text-sm text-[#626875]">
                  Booked on {confirmedBooking.createdAt} •{" "}
                  {getPaymentMethodLabel(confirmedBooking.paymentMethod)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2D9CC] bg-[#FAF6F0] px-4 py-2.5 text-left sm:text-right">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#626875]">
                Booking ID
              </p>
              <p className="font-mono text-base font-bold text-[#1B2A4A]">
                {confirmedBooking.bookingId}
              </p>
            </div>
          </div>

          {/* Unlocked Owner Contact Card + Pickup QR Pass */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Owner Contact Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#2A7B5F]/35 bg-[#2A7B5F]/[0.05] p-5 md:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2A7B5F] px-2.5 py-1 text-[11px] font-semibold text-white">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Contact Unlocked
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2A7B5F]">
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    Verified Owner
                  </span>
                </div>

                <h2 className="mt-4 font-heading text-lg font-bold text-[#1B2A4A]">
                  {confirmedBooking.ownerName}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[#626875]">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-[#C9963E]"
                    aria-hidden="true"
                  />
                  {confirmedBooking.area}
                </p>

                <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#2A7B5F]/25 bg-white px-4 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2A7B5F]/10 text-[#2A7B5F]">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#626875]">
                      Lender Phone Number
                    </p>
                    <a
                      href={`tel:${confirmedBooking.ownerPhone.replace(/\s+/g, "")}`}
                      className="text-base font-bold tracking-tight text-[#1B2A4A] hover:text-[#2A7B5F] tabular-nums"
                    >
                      {confirmedBooking.ownerPhone}
                    </a>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#626875]">
                <strong className="font-semibold text-[#1B2A4A]">
                  Pickup Note:
                </strong>{" "}
                {confirmedBooking.pickupNote}
              </p>
            </div>

            {/* Pickup Handover QR Pass */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0] p-5 text-center md:col-span-5">
              <div className="rounded-xl border border-[#E2D9CC] bg-white p-2.5 shadow-xs">
                <QrCodeSvg
                  value={`AAPAS-PASS|${confirmedBooking.bookingId}|${confirmedBooking.listingId}`}
                  size={136}
                  label={`Booking pickup QR pass for ${confirmedBooking.bookingId}`}
                />
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#1B2A4A]">
                Booking QR Pass
              </p>
              <p className="mt-0.5 text-[11px] text-[#626875]">
                Show this code at pickup handover for quick verification.
              </p>
            </div>
          </div>

          {/* Itemized Bill Table */}
          <div className="mt-8">
            <h3 className="font-heading text-base font-bold text-[#1B2A4A]">
              Itemized Payment Receipt
            </h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-[#E2D9CC]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F0E8DC] text-xs font-semibold uppercase tracking-wider text-[#1B2A4A]">
                    <tr>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Dates / Terms</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2D9CC] bg-white">
                    <tr>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#1B2A4A]">
                          {confirmedBooking.listingTitle}
                        </p>
                        <p className="text-xs text-[#626875]">
                          {confirmedBooking.category} • ₹
                          {formatINR(confirmedBooking.dailyPrice)} / day ×{" "}
                          {confirmedBooking.days}{" "}
                          {confirmedBooking.days === 1 ? "day" : "days"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#626875] sm:text-sm">
                        {formatDisplayDate(confirmedBooking.startDate)} –{" "}
                        {formatDisplayDate(confirmedBooking.endDate)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[#1B2A4A] tabular-nums">
                        ₹{formatINR(confirmedBooking.rentalSubtotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#1B2A4A]">
                          Refundable Security Deposit
                        </p>
                        <p className="text-xs text-[#2A7B5F]">
                          Returned on safe return
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#626875]">
                        Held safely in escrow
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[#1B2A4A] tabular-nums">
                        ₹{formatINR(confirmedBooking.deposit)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#1B2A4A]">
                          Platform Trust Fee
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-[#2A7B5F]/10 px-2 py-0.5 text-[11px] font-semibold text-[#2A7B5F]">
                          ₹20 Waived (Demo)
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[#2A7B5F] tabular-nums">
                        ₹0
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-[#FAF6F0]">
                    <tr>
                      <td
                        colSpan={2}
                        className="px-4 py-4 font-heading text-base font-bold text-[#1B2A4A]"
                      >
                        Total Paid Today
                      </td>
                      <td className="px-4 py-4 text-right font-heading text-xl font-bold text-[#1B2A4A] tabular-nums">
                        ₹{formatINR(confirmedBooking.totalPaid)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E2D9CC] bg-[#F0E8DC] px-5 py-2.5 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#E2D9CC]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / Save Bill
            </button>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#121D35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Go to Dashboard
            </Link>

            <Link
              href="/explore"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1B2A4A]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Explore
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Breadcrumb / Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/listing/${listing.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#626875] transition-colors hover:text-[#1B2A4A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Listing
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A7B5F]/25 bg-[#2A7B5F]/10 px-3 py-1 text-xs font-semibold text-[#2A7B5F]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          AAPAS Escrow Protection • Demo Checkout
        </span>
      </div>

      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C9963E]">
          Secure Checkout
        </p>
        <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-[#1B2A4A] sm:text-4xl">
          Complete your rental
        </h1>
        <p className="mt-1.5 text-sm text-[#626875]">
          Review your dates, pick a payment method, and unlock the owner&apos;s
          contact details immediately on confirmation.
        </p>
      </div>

      {/* Two-column editorial layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Rental Details & Payment Method */}
        <div className="space-y-6 lg:col-span-7">
          {/* Compact Item Summary */}
          <section className="rounded-2xl border border-[#E2D9CC] bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E2D9CC] bg-[#F0E8DC]">
                {listing.imageUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={listing.imageUrl}
                      alt={listing.title}
                      className="h-full w-full object-cover"
                    />
                  </>
                ) : (
                  <Sparkles
                    className="h-6 w-6 text-[#1B2A4A]/60"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-[#E2D9CC] bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B2A4A]">
                    {listing.category}
                  </span>
                  <span className="text-xs font-medium text-[#626875]">
                    Condition: {listing.condition}
                  </span>
                </div>
                <h2 className="mt-1.5 truncate font-heading text-xl font-bold text-[#1B2A4A]">
                  {listing.title}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#626875]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#1B2A4A]">
                    {listing.owner.name}
                    {listing.owner.verified && (
                      <BadgeCheck
                        className="h-3.5 w-3.5 text-[#2A7B5F]"
                        aria-label="Verified owner"
                      />
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin
                      className="h-3.5 w-3.5 text-[#C9963E]"
                      aria-hidden="true"
                    />
                    {listing.area}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Dates & Optional Pickup Note */}
          <section className="rounded-2xl border border-[#E2D9CC] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <CalendarDays
                className="h-4 w-4 text-[#C9963E]"
                aria-hidden="true"
              />
              <h2 className="font-heading text-lg font-bold text-[#1B2A4A]">
                Rental Dates & Pickup Note
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-start-date"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#626875]"
                >
                  Start Date
                </label>
                <input
                  id="checkout-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E2D9CC] bg-[#FAF6F0] px-3.5 py-2.5 text-sm font-medium text-[#1B2A4A] focus:border-[#1B2A4A] focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-end-date"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#626875]"
                >
                  End Date
                </label>
                <input
                  id="checkout-end-date"
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E2D9CC] bg-[#FAF6F0] px-3.5 py-2.5 text-sm font-medium text-[#1B2A4A] focus:border-[#1B2A4A] focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
                />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#E2D9CC] bg-[#FAF6F0] px-4 py-2.5 text-xs">
              <span className="text-[#626875]">
                {formatDisplayDate(startDate)} → {formatDisplayDate(endDate)}
              </span>
              <span className="font-semibold text-[#1B2A4A] tabular-nums">
                {days} {days === 1 ? "day" : "days"} selected
              </span>
            </div>

            <div className="mt-4">
              <label
                htmlFor="checkout-pickup-note"
                className="block text-xs font-semibold uppercase tracking-wider text-[#626875]"
              >
                Pickup / Delivery Note{" "}
                <span className="font-normal normal-case text-[#626875]">
                  (Optional)
                </span>
              </label>
              <textarea
                id="checkout-pickup-note"
                rows={2}
                value={pickupNote}
                onChange={(e) => setPickupNote(e.target.value)}
                placeholder={`e.g., Pickup at ${listing.area} gate around 5:00 PM`}
                className="mt-1.5 w-full resize-none rounded-xl border border-[#E2D9CC] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#1B2A4A] placeholder:text-[#626875]/75 focus:border-[#1B2A4A] focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
              />
            </div>
          </section>

          {/* Payment Method Tabs */}
          <section className="rounded-2xl border border-[#E2D9CC] bg-white p-5 sm:p-6">
            <h2 className="font-heading text-lg font-bold text-[#1B2A4A]">
              Payment Method
            </h2>
            <p className="mt-0.5 text-xs text-[#626875]">
              Demo environment — no real money will be charged.
            </p>

            {/* Tab Bar */}
            <div
              role="tablist"
              aria-label="Payment methods"
              className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#E2D9CC] bg-[#F0E8DC] p-1"
            >
              {(
                [
                  { id: "upi", label: "UPI / QR Scan", icon: QrCode },
                  { id: "card", label: "Card (Demo)", icon: CreditCard },
                  { id: "cash", label: "Cash at Pickup", icon: Banknote },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = paymentMethod === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPaymentMethod(tab.id)}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-2 py-2.5 text-xs font-semibold transition-all sm:flex-row sm:gap-1.5 ${
                      active
                        ? "bg-[#1B2A4A] text-white shadow-xs"
                        : "text-[#1B2A4A]/80 hover:bg-white/60 hover:text-[#1B2A4A]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content: UPI / QR Scan */}
            {paymentMethod === "upi" && (
              <div className="mt-5 rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0] p-5">
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                  {/* Crisp QR Card */}
                  <div className="flex flex-col items-center rounded-2xl border border-[#E2D9CC] bg-white p-3.5 shadow-xs">
                    <QrCodeSvg
                      value={upiPayload}
                      size={168}
                      label={`UPI payment QR code for ₹${formatINR(totalPayable)}`}
                    />
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B2A4A]">
                      Scan with GPay • PhonePe • Paytm
                    </span>
                  </div>

                  {/* UPI Details & CTA */}
                  <div className="flex flex-1 flex-col justify-between self-stretch text-center sm:text-left">
                    <div>
                      <span className="inline-flex items-center rounded-full bg-[#C9963E]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B2A4A]">
                        Instant Verification (Demo)
                      </span>
                      <p className="mt-2.5 text-sm font-medium text-[#1B2A4A]">
                        Pay{" "}
                        <span className="font-bold tabular-nums">
                          ₹{formatINR(totalPayable)}
                        </span>{" "}
                        via any UPI app to confirm your booking.
                      </p>

                      {/* UPI ID Copy Box */}
                      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#E2D9CC] bg-white px-3.5 py-2.5">
                        <div className="min-w-0 text-left">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#626875]">
                            UPI ID
                          </p>
                          <p className="truncate font-mono text-xs font-semibold text-[#1B2A4A] sm:text-sm">
                            {UPI_ID}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#E2D9CC] bg-[#F0E8DC] px-2.5 py-1.5 text-xs font-semibold text-[#1B2A4A] transition-colors hover:bg-[#E2D9CC]"
                        >
                          {copiedUpi ? (
                            <>
                              <Check
                                className="h-3.5 w-3.5 text-[#2A7B5F]"
                                aria-hidden="true"
                              />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isVerifying}
                      onClick={handleConfirmBooking}
                      className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C9963E] px-5 py-3 text-sm font-bold text-[#1B2A4A] shadow-xs transition-all hover:bg-[#b88632] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A] disabled:cursor-not-allowed disabled:opacity-80"
                    >
                      {isVerifying ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Verifying payment...
                        </>
                      ) : (
                        <>
                          <CheckCircle2
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          I&apos;ve Paid — Confirm Booking
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab Content: Card (Demo) */}
            {paymentMethod === "card" && (
              <div className="mt-5 rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0] p-5">
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="demo-card-number"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#626875]"
                    >
                      Card Number (Demo)
                    </label>
                    <input
                      id="demo-card-number"
                      type="text"
                      defaultValue="4242 •••• •••• 4242"
                      readOnly
                      className="mt-1 w-full rounded-xl border border-[#E2D9CC] bg-white px-3.5 py-2.5 font-mono text-sm text-[#1B2A4A]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="demo-card-expiry"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#626875]"
                      >
                        Expiry
                      </label>
                      <input
                        id="demo-card-expiry"
                        type="text"
                        defaultValue="08/29"
                        readOnly
                        className="mt-1 w-full rounded-xl border border-[#E2D9CC] bg-white px-3.5 py-2.5 font-mono text-sm text-[#1B2A4A]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="demo-card-cvv"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#626875]"
                      >
                        CVV
                      </label>
                      <input
                        id="demo-card-cvv"
                        type="text"
                        defaultValue="•••"
                        readOnly
                        className="mt-1 w-full rounded-xl border border-[#E2D9CC] bg-white px-3.5 py-2.5 font-mono text-sm text-[#1B2A4A]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={handleConfirmBooking}
                  className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B2A4A] px-5 py-3 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#121D35] disabled:cursor-not-allowed disabled:opacity-80"
                >
                  {isVerifying ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Verifying payment...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      I&apos;ve Paid — Confirm Booking
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Tab Content: Cash at Pickup */}
            {paymentMethod === "cash" && (
              <div className="mt-5 rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0] p-5">
                <p className="text-sm font-semibold text-[#1B2A4A]">
                  Pay directly in person when you inspect the item.
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#626875]">
                  Bring your Booking QR Pass and settle ₹
                  {formatINR(totalPayable)} (rental + refundable deposit) with{" "}
                  {listing.owner.name} at handover in {listing.area}. Always
                  confirm the item&apos;s condition together before paying.
                </p>

                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={handleConfirmBooking}
                  className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B2A4A] px-5 py-3 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#121D35] disabled:cursor-not-allowed disabled:opacity-80"
                >
                  {isVerifying ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Verifying payment...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      I&apos;ve Paid — Confirm Booking
                    </>
                  )}
                </button>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Live Itemized Bill Summary */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-2xl border border-[#E2D9CC] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E2D9CC] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C9963E]">
                  Itemized Bill
                </p>
                <h2 className="font-heading text-xl font-bold text-[#1B2A4A]">
                  Payment Summary
                </h2>
              </div>
              <span className="rounded-full bg-[#F0E8DC] px-2.5 py-1 text-xs font-semibold text-[#1B2A4A] tabular-nums">
                {days} {days === 1 ? "Day" : "Days"}
              </span>
            </div>

            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <dt className="font-medium text-[#1B2A4A]">
                    ₹{formatINR(listing.dailyPrice)} × {days}{" "}
                    {days === 1 ? "day" : "days"}
                  </dt>
                  <dd className="text-xs text-[#626875]">Rental subtotal</dd>
                </div>
                <dd className="font-semibold text-[#1B2A4A] tabular-nums">
                  ₹{formatINR(rentalSubtotal)}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <dt className="font-medium text-[#1B2A4A]">
                    Refundable Security Deposit
                  </dt>
                  <dd className="text-xs font-medium text-[#2A7B5F]">
                    Returned on safe return
                  </dd>
                </div>
                <dd className="font-semibold text-[#1B2A4A] tabular-nums">
                  ₹{formatINR(listing.deposit)}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <dt className="font-medium text-[#1B2A4A]">
                    Platform Trust Fee
                  </dt>
                  <dd className="mt-0.5 inline-flex items-center rounded-full bg-[#2A7B5F]/10 px-2 py-0.5 text-[11px] font-semibold text-[#2A7B5F]">
                    ₹20 waived for Demo
                  </dd>
                </div>
                <dd className="font-semibold text-[#2A7B5F] tabular-nums">
                  ₹{trustFee}
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-[#E2D9CC] pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-heading text-base font-bold text-[#1B2A4A]">
                  Total Payable Today
                </span>
                <span className="font-heading text-2xl font-bold text-[#1B2A4A] tabular-nums">
                  ₹{formatINR(totalPayable)}
                </span>
              </div>
            </div>

            {/* Verified Green Safety Note */}
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#2A7B5F]/25 bg-[#2A7B5F]/[0.06] p-3.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#2A7B5F]"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-[#1B2A4A]">
                Owner&apos;s phone number unlocks immediately on the receipt
                &amp; Dashboard after payment.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
