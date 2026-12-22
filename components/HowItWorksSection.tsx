"use client";

import { useState } from "react";
import {
  CalendarCheck,
  Camera,
  CheckCircle2,
  RefreshCw,
  Search,
} from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: Search,
    title: "Search Nearby",
    description:
      "Find verified cameras, laptops, calculators, or travel gear in Jadavpur, Salt Lake, or College Street.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Book & Verify",
    description:
      "Pick your dates, see transparent pricing + refundable deposit, and confirm with a verified student/neighbor ID.",
  },
  {
    number: "03",
    icon: Camera,
    title: "Safe Handover",
    description:
      "Meet at a local campus or neighborhood spot and snap quick handover photos for protection.",
  },
  {
    number: "04",
    icon: RefreshCw,
    title: "Return & Earn",
    description:
      "Drop it back on time, get your deposit refunded, or earn extra income from idle gear.",
  },
];

const ROLE_TIPS = {
  borrowers: {
    label: "For Borrowers",
    points: [
      "Pay only for the days you need — no expensive one-off purchases.",
      "Every listing shows the daily rate and refundable deposit upfront.",
      "Pick up nearby around campus or metro hubs after quick ID verification.",
    ],
  },
  lenders: {
    label: "For Lenders",
    points: [
      "List idle gear for free and set your own daily rate and deposit.",
      "Approve requests only from verified students and Kolkata neighbors.",
      "Handover photos protect your item from pickup until safe return.",
    ],
  },
} as const;

type RoleKey = keyof typeof ROLE_TIPS;

export function HowItWorksSection() {
  const [role, setRole] = useState<RoleKey>("borrowers");
  const activeRole = ROLE_TIPS[role];

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 border-y border-border bg-beige/65"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
              Simple &amp; Trust-First
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-navy sm:text-3xl"
            >
              How AAPAS Works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted sm:text-base">
              Built around transparent deposits and local campus handovers so
              borrowing and lending feel effortless.
            </p>
          </div>

          {/* Clean Toggle: For Borrowers / For Lenders */}
          <div
            role="tablist"
            aria-label="View tips for borrowers or lenders"
            className="inline-flex w-fit shrink-0 rounded-full border border-border bg-surface p-1"
          >
            {(["borrowers", "lenders"] as const).map((key) => {
              const isActive = role === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setRole(key)}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                    isActive
                      ? "bg-navy text-surface"
                      : "text-text-muted hover:text-navy"
                  }`}
                >
                  {ROLE_TIPS[key].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-Step Horizontal Flow */}
        <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.number}
                className="relative flex h-full flex-col rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-cream text-navy">
                    <Icon className="h-5 w-5 stroke-[1.8]" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-bold tracking-wider text-gold tabular-nums">
                    STEP {step.number}
                  </span>
                </div>

                {/* Subtle connector line on desktop between cards */}
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-5 top-10 hidden h-px w-5 bg-border lg:block"
                  />
                )}

                <h3 className="mt-4 text-base font-bold text-navy">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>

        {/* Compact Borrower vs Lender Quick Highlights */}
        <div
          role="tabpanel"
          aria-label={activeRole.label}
          className="mt-6 rounded-2xl border border-border bg-cream px-5 py-4 sm:px-6"
        >
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-6">
            {activeRole.points.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-verified"
                  aria-hidden="true"
                />
                <span className="text-xs leading-relaxed text-text sm:text-sm">
                  {point}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
