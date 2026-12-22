"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Menu, X } from "lucide-react";
import { AapasLogo } from "@/components/AapasLogo";

const PUBLIC_NAV_LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#contact", label: "Contact" },
];

const AUTH_NAV_LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/list", label: "List an Item" },
];

function subscribeAuth(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("aapas-auth-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("aapas-auth-change", callback);
  };
}

function getAuthSnapshot(): boolean {
  try {
    return Boolean(
      window.localStorage.getItem("aapas_token") ||
        window.localStorage.getItem("aapas_user")
    );
  } catch {
    return false;
  }
}

export function Navbar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    () => false
  );

  const navLinks = isLoggedIn ? AUTH_NAV_LINKS : PUBLIC_NAV_LINKS;

  function handleSignOut() {
    try {
      window.localStorage.removeItem("aapas_token");
      window.localStorage.removeItem("aapas_user");
      window.dispatchEvent(new Event("aapas-auth-change"));
    } catch {
      // Ignore storage errors in restricted contexts
    }
    setMobileOpen(false);
    router.push("/");
  }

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
          {navLinks.map((link) => (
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

        {/* Right: Location pill & Auth action */}
        <div className="hidden items-center gap-3 md:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-beige px-3.5 py-1.5 text-xs font-medium text-navy">
            <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            Kolkata
          </span>
          {isLoggedIn ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-navy transition-colors hover:bg-beige focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center justify-center rounded-full bg-navy px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              Get Started
            </Link>
          )}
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
            {navLinks.map((link) => (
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
            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium text-navy transition-colors hover:bg-beige"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </button>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-full items-center justify-center rounded-full bg-navy px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-navy-hover"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
