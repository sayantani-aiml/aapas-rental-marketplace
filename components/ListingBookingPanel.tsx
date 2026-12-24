"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { Listing } from "@/lib/mock-data";

const MS_PER_DAY = 86_400_000;

interface ListingBookingPanelProps {
  listing: Listing;
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function parseUTCDate(dateString: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  return Number.isNaN(ms) ? null : ms;
}

function addOneDay(dateString: string): string | undefined {
  const ms = parseUTCDate(dateString);
  if (ms === null) return undefined;
  const next = new Date(ms + MS_PER_DAY);
  return next.toISOString().slice(0, 10);
}

function formatDisplayDate(dateString: string): string {
  const ms = parseUTCDate(dateString);
  if (ms === null) return dateString;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(ms));
}

function getTodayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function ListingBookingPanel({ listing }: ListingBookingPanelProps) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmationRef, setConfirmationRef] = useState<string | null>(null);

  const startMs = startDate ? parseUTCDate(startDate) : null;
  const endMs = endDate ? parseUTCDate(endDate) : null;
  const days =
    startMs !== null && endMs !== null && endMs > startMs
      ? Math.round((endMs - startMs) / MS_PER_DAY)
      : 0;

  const rentalSubtotal = days * listing.dailyPrice;
  const totalCost = rentalSubtotal + listing.deposit;
  const minEndDate = startDate ? addOneDay(startDate) : undefined;
  const hasInvalidRange =
    startMs !== null && endMs !== null && endMs <= startMs;

  function handleStartDateChange(value: string) {
    setStartDate(value);
    setError(null);
    if (value && endDate && endDate <= value) {
      setEndDate("");
    }
  }

  function handleEndDateChange(value: string) {
    setEndDate(value);
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!listing.available) {
      setError("This item is currently unavailable for new requests.");
      return;
    }

    if (!startDate || !endDate) {
      setError("Please select both a pickup date and a return date.");
      return;
    }

    const todayISO = getTodayLocalISO();
    if (startDate < todayISO) {
      setError("Pickup date cannot be in the past.");
      return;
    }

    if (days <= 0) {
      setError("Return date must be at least 1 day after the pickup date.");
      return;
    }

    const shortCode = listing.id
      .replace(/^lst-/, "")
      .slice(0, 4)
      .toUpperCase();
    const dateStamp = startDate.replace(/-/g, "").slice(4);
    setError(null);
    setConfirmationRef(`AAP-${shortCode}-${dateStamp}-${days}D`);
  }

  function handleModifyRequest() {
    setConfirmationRef(null);
    setError(null);
  }

  if (confirmationRef) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-verified/30 bg-surface p-6 shadow-[0_12px_32px_-16px_rgba(27,42,74,0.16)]"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-verified/12 text-verified">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-verified">
              Request Sent
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-navy">
              Booking request confirmed
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Reference{" "}
              <span className="font-mono font-semibold text-navy">
                {confirmationRef}
              </span>
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-text-muted">
          We&apos;ve notified{" "}
          <span className="font-semibold text-text">{listing.owner.name}</span>{" "}
          about your request. No payment is charged until the owner approves
          your dates and pickup handover.
        </p>

        <dl className="mt-5 space-y-3 rounded-xl border border-border bg-cream/70 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-text-muted">Rental window</dt>
            <dd className="text-right font-semibold text-navy tabular-nums">
              {formatDisplayDate(startDate)} → {formatDisplayDate(endDate)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-text-muted">Duration</dt>
            <dd className="font-medium text-text tabular-nums">
              {days} {days === 1 ? "day" : "days"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-text-muted">Pickup area</dt>
            <dd className="inline-flex items-center gap-1 font-medium text-text">
              <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              {listing.area}
            </dd>
          </div>
          <div className="border-t border-border pt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-text-muted tabular-nums">
              <dt>
                ₹{formatINR(listing.dailyPrice)} × {days}{" "}
                {days === 1 ? "day" : "days"}
              </dt>
              <dd>₹{formatINR(rentalSubtotal)}</dd>
            </div>
            <div className="flex items-center justify-between text-xs text-text-muted tabular-nums">
              <dt>Refundable deposit</dt>
              <dd>₹{formatINR(listing.deposit)}</dd>
            </div>
            <div className="flex items-center justify-between pt-1 font-bold text-navy tabular-nums">
              <dt>Estimated total at pickup</dt>
              <dd>₹{formatINR(totalCost)}</dd>
            </div>
          </div>
        </dl>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleModifyRequest}
            className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl border border-border bg-cream px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-beige"
          >
            Modify Dates
          </button>
          <Link
            href="/explore"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover"
          >
            Browse More Gear
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <p className="mt-3 text-center text-[11px] text-text-muted">
          Demo preview mode — backend booking persistence is coming soon.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-border bg-surface p-6 shadow-[0_12px_32px_-16px_rgba(27,42,74,0.16)]"
    >
      {/* Price Header */}
      <div className="flex items-end justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="tabular-nums text-navy">
            <span className="text-3xl font-bold">
              ₹{formatINR(listing.dailyPrice)}
            </span>
            <span className="ml-1.5 text-sm font-medium text-text-muted">
              / day
            </span>
          </p>
          <p className="mt-1 text-xs text-text-muted tabular-nums">
            + ₹{formatINR(listing.deposit)} refundable security deposit
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
            listing.available
              ? "bg-verified/12 text-verified"
              : "bg-beige text-text-muted"
          }`}
        >
          {listing.available ? "Available" : "Unavailable"}
        </span>
      </div>

      {/* Native Date-Range Picker */}
      <div className="mt-5">
        <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
          <Calendar className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          Select Rental Dates
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="rental-start-date"
              className="mb-1 block text-xs font-medium text-text"
            >
              Pickup date
            </label>
            <input
              id="rental-start-date"
              name="startDate"
              type="date"
              value={startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-cream/70 px-3 text-sm text-text focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
              required
            />
          </div>

          <div>
            <label
              htmlFor="rental-end-date"
              className="mb-1 block text-xs font-medium text-text"
            >
              Return date
            </label>
            <input
              id="rental-end-date"
              name="endDate"
              type="date"
              value={endDate}
              min={minEndDate}
              onChange={(e) => handleEndDateChange(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-cream/70 px-3 text-sm text-text focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
              required
            />
          </div>
        </div>
      </div>

      {/* Live Cost Breakdown */}
      <div className="mt-5 rounded-xl border border-border bg-cream/70 p-4">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-text-muted">
          <span>Cost Breakdown</span>
          {days > 0 && (
            <span className="rounded-md bg-beige px-2 py-0.5 text-[11px] font-bold text-navy normal-case tabular-nums">
              {days} {days === 1 ? "day" : "days"}
            </span>
          )}
        </div>

        <dl className="mt-3 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-text-muted tabular-nums">
              ₹{formatINR(listing.dailyPrice)} × {days}{" "}
              {days === 1 ? "day" : "days"}
            </dt>
            <dd className="font-medium text-text tabular-nums">
              ₹{formatINR(rentalSubtotal)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-text-muted">Refundable deposit</dt>
            <dd className="font-medium text-text tabular-nums">
              ₹{formatINR(listing.deposit)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
            <dt className="font-bold text-navy">Total due at pickup</dt>
            <dd className="text-lg font-bold text-navy tabular-nums">
              ₹{formatINR(days > 0 ? totalCost : listing.deposit)}
            </dd>
          </div>
        </dl>

        {days === 0 && !hasInvalidRange && (
          <p className="mt-2.5 text-[11px] text-text-muted">
            Pick a start and return date to calculate your rental total.
          </p>
        )}
        {hasInvalidRange && (
          <p className="mt-2.5 text-[11px] font-medium text-red-700">
            Return date must be after the pickup date.
          </p>
        )}
      </div>

      {/* Validation Error */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      {/* Submit Action */}
      <button
        type="submit"
        disabled={!listing.available}
        className="mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-navy px-5 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50"
      >
        {listing.available ? "Request to Rent" : "Currently Unavailable"}
      </button>

      {/* Trust Note */}
      <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-text-muted">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-verified"
          aria-hidden="true"
        />
        <p>
          You won&apos;t be charged now. Deposit is held transparently at
          handover and refunded upon safe return.
        </p>
      </div>
    </form>
  );
}
