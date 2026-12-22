import Link from "next/link";
import { MapPin } from "lucide-react";
import { AapasLogo } from "@/components/AapasLogo";
import { KOLKATA_AREAS } from "@/lib/mock-data";

const MARKETPLACE_LINKS = [
  { href: "/explore", label: "Explore Listings" },
  { href: "/list", label: "List an Item" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/auth", label: "Sign In / Join" },
];

const SUPPORT_LINKS = [
  { href: "/safety", label: "Trust & Verification" },
  { href: "/guidelines", label: "Rental Guidelines" },
  { href: "/faq", label: "Help & FAQs" },
  { href: "/contact", label: "Contact Us" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="contact"
      className="mt-auto scroll-mt-16 border-t border-border bg-beige text-text"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center">
              <AapasLogo size="sm" />
            </Link>
            <p className="text-sm font-medium text-text-muted">
              Zarooratein, Aapas Mein.
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-cream px-3 py-1 text-xs font-medium text-navy">
              <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Made for Kolkata · Beta Pilot
            </span>
          </div>

          {/* Column 2: Marketplace */}
          <div>
            <h3 className="text-sm font-semibold text-navy">Marketplace</h3>
            <ul className="mt-4 space-y-2.5">
              {MARKETPLACE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-text-muted transition-colors hover:text-navy"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Kolkata Hubs */}
          <div>
            <h3 className="text-sm font-semibold text-navy">Kolkata Hubs</h3>
            <ul className="mt-4 space-y-2.5">
              {KOLKATA_AREAS.map((area) => (
                <li key={area}>
                  <Link
                    href={`/explore?area=${encodeURIComponent(area)}`}
                    className="text-sm text-text-muted transition-colors hover:text-navy"
                  >
                    {area}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Support */}
          <div>
            <h3 className="text-sm font-semibold text-navy">Trust &amp; Support</h3>
            <ul className="mt-4 space-y-2.5">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-text-muted transition-colors hover:text-navy"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-text-muted sm:flex-row sm:items-center">
          <p>© {year} AAPAS. Peer-to-peer rentals built for Kolkata.</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Built by Team AAPAS</span>
            <span aria-hidden="true">•</span>
            <a
              href="mailto:team@aapas-kolkata.demo"
              className="font-medium text-navy underline-offset-4 hover:underline"
            >
              team@aapas-kolkata.demo
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-navy underline-offset-4 hover:underline"
            >
              GitHub
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
