import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Camera,
  Handshake,
  Laptop,
  MapPin,
  Projector,
  ShieldCheck,
  Star,
  Tent,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { Navbar } from "@/components/Navbar";
import { PopularListingsSection } from "@/components/PopularListingsSection";
import { SafeImage } from "@/components/SafeImage";
import { SearchBar } from "@/components/SearchBar";
import { MOCK_LISTINGS } from "@/lib/mock-data";

const KOLKATA_HUB_IMAGE =
  "https://images.unsplash.com/photo-1677307816181-1446ab18913e?auto=format&fit=crop&w=900&q=80";

const QUICK_CATEGORIES = [
  { label: "Cameras", query: "camera", icon: Camera },
  { label: "Laptops", query: "laptop", icon: Laptop },
  { label: "Calculators", query: "calculator", icon: Calculator },
  { label: "Travel & Camping", query: "camping", icon: Tent },
  { label: "Projectors", query: "projector", icon: Projector },
  { label: "Power Tools", query: "tools", icon: Wrench },
];

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Verified Student IDs",
    description: "College & neighborhood KYC checks",
  },
  {
    icon: Handshake,
    title: "Handover Protection",
    description: "Photo checklist at pickup & return",
  },
  {
    icon: Wallet,
    title: "Refundable Deposits",
    description: "Transparent holds, returned fast",
  },
  {
    icon: Users,
    title: "Local Circles",
    description: "Borrow within your campus & block",
  },
];

const LOCAL_CIRCLES = [
  "Jadavpur University",
  "Techno Main Salt Lake",
  "Presidency University",
  "College Street",
  "Salt Lake Sector V",
  "Gariahat & Ballygunge",
];

export default function Home() {
  const featuredListing = MOCK_LISTINGS[0];

  return (
    <div className="flex min-h-full flex-col bg-cream text-text">
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 md:pb-12 md:pt-14 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left copy */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-beige px-3.5 py-1 text-xs font-semibold text-navy">
                <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Zarooratein, Aapas Mein. · Kolkata Pilot
              </span>

              <h1 className="mt-5 text-4xl font-bold leading-[1.12] tracking-tight text-navy sm:text-5xl lg:text-[3.25rem]">
                Rent what you need.{" "}
                <span className="text-slate-blue">
                  Earn from what you own.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-text-muted sm:text-lg">
                Borrow cameras, laptops, exam calculators, and weekend gear from
                verified students and neighbors across Jadavpur, Salt Lake,
                College Street, and Gariahat.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  Browse Kolkata Gear
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/list"
                  className="inline-flex items-center rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-beige"
                >
                  List Your Item
                </Link>
              </div>
            </div>

            {/* Right hero card showcase */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-md lg:ml-auto lg:mr-0">
                {/* Showcase Card */}
                <div className="group overflow-hidden rounded-2xl border border-[#E2D9CC] bg-white shadow-[0_18px_44px_-22px_rgba(27,42,74,0.22)] transition-all duration-200 hover:shadow-lg">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F0E8DC]">
                    <SafeImage
                      src={featuredListing.imageUrl}
                      alt={featuredListing.title}
                      category={featuredListing.category}
                      title={featuredListing.title}
                      eager
                      className="transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Subtle gradient for overlaid badge legibility */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B2A4A]/50 via-transparent to-[#1B2A4A]/15"
                    />

                    {/* Verified Owner Badge (inside card padding) */}
                    <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-[#FAF6F0]/92 px-3 py-1.5 text-xs font-semibold text-[#2A7B5F] shadow-xs backdrop-blur-md">
                      <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                      Verified Owner
                    </div>

                    {/* Bottom row: Area pill + Price badge cleanly aligned inside padding */}
                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/50 bg-[#FAF6F0]/92 px-3 py-1.5 text-[11px] font-semibold text-[#1B2A4A] shadow-xs backdrop-blur-md">
                        <MapPin
                          className="h-3 w-3 shrink-0 text-[#C9963E]"
                          aria-hidden="true"
                        />
                        {featuredListing.area}
                      </span>

                      <div className="rounded-xl bg-[#1B2A4A]/90 px-3 py-1.5 text-right text-[#FAF6F0] shadow-xs backdrop-blur-md">
                        <p className="text-[10px] font-medium leading-tight text-[#FAF6F0]/80">
                          Weekend Rate
                        </p>
                        <p className="text-sm font-bold leading-snug tabular-nums">
                          ₹{featuredListing.dailyPrice.toLocaleString("en-IN")}
                          <span className="ml-0.5 text-[11px] font-normal text-[#FAF6F0]/80">
                            /day
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-text-muted">
                          {featuredListing.category}
                        </p>
                        <h2 className="mt-0.5 text-lg font-bold text-navy">
                          {featuredListing.title}
                        </h2>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-beige px-2.5 py-1 text-xs font-semibold text-navy tabular-nums">
                        <Star
                          className="h-3.5 w-3.5 fill-gold text-gold"
                          aria-hidden="true"
                        />
                        {featuredListing.owner.rating.toFixed(1)}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5 text-xs">
                      <span className="font-medium text-text">
                        Owned by {featuredListing.owner.name}
                      </span>
                      <Link
                        href={`/listing/${featuredListing.id}`}
                        className="font-semibold text-navy underline-offset-4 hover:underline"
                      >
                        View details →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Inline Search Bar */}
          <div className="mt-10 md:mt-12">
            <SearchBar />
          </div>

          {/* 3. Category Quick-Filter Pills */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
            <span className="mr-1 shrink-0 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Quick Browse:
            </span>
            {QUICK_CATEGORIES.map(({ label, query, icon: Icon }) => (
              <Link
                key={label}
                href={`/explore?category=${encodeURIComponent(query)}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-navy transition-colors hover:border-navy/40 hover:bg-beige"
              >
                <Icon className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Trust Strip / About */}
        <section
          id="about"
          aria-label="Why Kolkata trusts AAPAS"
          className="scroll-mt-20 border-y border-border bg-beige"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {TRUST_ITEMS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-cream text-navy">
                  <Icon className="h-5 w-5 stroke-[1.8]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-navy">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-muted">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5 & 6. Popular Near You in Kolkata Grid */}
        <PopularListingsSection listings={MOCK_LISTINGS} />

        {/* 7. How It Works */}
        <HowItWorksSection />

        {/* 8. Bottom Split Promo Row */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Join Your Local Circle */}
            <div className="grid grid-cols-1 gap-6 overflow-hidden rounded-2xl border border-[#E2D9CC] bg-[#F0E8DC] p-6 transition-all duration-200 hover:shadow-lg sm:grid-cols-12 sm:items-center sm:p-8 lg:col-span-7">
              <div className="flex h-full flex-col justify-between sm:col-span-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9963E]">
                    Campus &amp; Block Trust
                  </p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1B2A4A]">
                    Join Your Local Circle
                  </h2>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#626875]">
                    Rent closer to home or campus for faster handovers and lower
                    deposits with peers you already share a neighborhood with.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {LOCAL_CIRCLES.map((circle) => (
                    <Link
                      key={circle}
                      href={`/explore?q=${encodeURIComponent(circle)}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D9CC] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1B2A4A] transition-all duration-200 hover:border-[#C9963E] hover:bg-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9963E]"
                    >
                      <MapPin
                        className="h-3.5 w-3.5 text-[#2A7B5F]"
                        aria-hidden="true"
                      />
                      {circle}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0] shadow-sm sm:col-span-5 sm:aspect-[4/3]">
                <SafeImage
                  src={KOLKATA_HUB_IMAGE}
                  alt="Howrah Bridge overlooking Kolkata at dusk"
                  category="Kolkata Hubs"
                  title="Kolkata Pilot Hubs"
                  className="transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B2A4A]/65 via-[#1B2A4A]/10 to-transparent"
                />
                <div className="absolute inset-x-3 bottom-3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-[#FAF6F0]/90 px-2.5 py-1 text-[10px] font-semibold text-[#1B2A4A] backdrop-blur-md">
                    <MapPin className="h-3 w-3 text-[#C9963E]" aria-hidden="true" />
                    6 Active Kolkata Hubs
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Start Earning CTA Card */}
            <div className="flex flex-col justify-between rounded-2xl bg-[#1B2A4A] p-6 text-white shadow-sm transition-all duration-200 hover:shadow-lg sm:p-8 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                  Zero Listing Fee
                </p>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight">
                  Have idle gear? Start earning
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-cream/80">
                  Turn your camera, tripod, scientific calculator, or camping
                  tent into extra pocket money with verified local borrowers.
                </p>
              </div>

              <div className="mt-6">
                <Link
                  href="/list"
                  className="inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-beige focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
                >
                  List an Item Now
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
