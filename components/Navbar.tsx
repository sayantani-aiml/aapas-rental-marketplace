"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Menu, X } from "lucide-react";
import { AapasLogo } from "@/components/AapasLogo";

const NAV_LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/list", label: "List an Item" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-cream/95 backdrop-blur-sm">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Left: Logo */}
        <Link
          href="/"
          className="inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          aria-label="AAPAS Home"
        >
          <AapasLogo />
        </Link>

        {/* Center: Desktop navigation */}
        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-sm font-medium text-text-muted transition-colors hover:text-navy"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right: Location pill & Sign In / Join */}
        <div className="hidden items-center gap-3 md:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-beige px-3.5 py-1.5 text-xs font-medium text-navy">
            <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            Kolkata
          </span>
          <Link
            href="/auth"
            className="inline-flex items-center justify-center rounded-full bg-navy px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Sign In / Join
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-navy transition-colors hover:bg-beige md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-border bg-cream px-4 pb-5 pt-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-text transition-colors hover:bg-beige hover:text-navy"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-beige px-3.5 py-1.5 text-xs font-medium text-navy">
              <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Kolkata
            </span>
            <Link
              href="/auth"
              onClick={() => setMobileOpen(false)}
              className="inline-flex w-full items-center justify-center rounded-full bg-navy px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-navy-hover"
            >
              Sign In / Join
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
