# AAPAS

**Zarooratein, Aapas Mein.**

A hyperlocal peer-to-peer rental marketplace built for students and neighbors across Kolkata. Instead of buying expensive gear for a single exam, college fest, hackathon, or weekend trip, rent what you need from verified people in your own neighborhood—across **Salt Lake / Sector V**, **Jadavpur & JU**, **College Street**, **Gariahat**, **New Town**, and **Howrah / Shibpur**.

---

## Core Features

### Hyperlocal Explore (`/explore`)
- Browse the **18-item Kolkata catalog** spanning 8 categories: *Tables & Furniture*, *Cameras*, *Laptops*, *Calculators*, *Projectors*, *Travel & Camping*, *Power Tools*, and *Audio*.
- Filter by neighborhood area, category, and daily price range, sort results (`Recommended`, price, rating), and search instantly.
- Clickable **ListingCard** grid where item titles and photos open `/listing/[id]`, owner names open the Member Profile modal, and **Rent Now** navigates straight to `/checkout/[id]`.

### Ask AAPAS AI (`components/AiRentalAssistant.tsx`)
- Built-in natural-language local rental finder that runs in **Demo Mode with zero external API keys**.
- Supports quick prompts (`"I need a table"`, `"Camera under ₹1,000/day"`, `"Study setup in Jadavpur"`, `"Projector for society event"`), category alias parsing, Kolkata area & budget extraction, and **"Best Value"** tagging.
- Returns matched items with direct links to rent or explore further.

### Two-Way Item Requests • Needs Board (`/requests`)
- When an item isn't listed yet, students and neighbors can post an open request with category, area, budget, and dates.
- Lenders can reply directly in a thread with a **daily rate**, message, and **photo attachment** (local file upload encoded via `FileReader` up to 2 MB, or an image URL).
- Persists requests and replies locally under `aapas_demo_requests` so state survives refreshes.

### Trust, Credibility & Privacy-Gated Contacts
- Clickable **Member Profile modals** across Explore, Dashboard, and Requests showing ratings, review counts, verification badges, Kolkata area, and campus/institution affiliations.
- **Phone numbers stay hidden** while browsing and on open boards; the lender's contact number unlocks only after booking approval or checkout confirmation.

### Rent Now Checkout, UPI QR & Itemized Bill (`/checkout/[id]`)
- Two-column editorial checkout supporting **Start Date / End Date** pickers with auto-calculated rental days and an optional pickup/delivery note.
- Payment method tabs: **UPI / QR Scan** (default), **Card (Demo)**, and **Cash at Pickup**.
- Generates a crisp, zero-dependency **inline SVG UPI QR card** with copyable UPI ID **`aapas.rentals@okhdfcbank`** and a simulated verification step (`"Verifying payment..."`).
- Live itemized bill summary (daily rate × days, refundable security deposit, waived demo platform trust fee, and bold total payable).
- **Post-Payment Receipt View** with Booking ID (`AAP-YYYY-XXXX`), timestamp, itemized table, **Unlocked Owner Contact Card**, **Booking QR Pass** (inline SVG) for handover verification, **Print / Save Bill** (`window.print()`), and persistence under `aapas_demo_bookings`.

### List an Item (`/list`) & Dashboard (`/dashboard`)
- **List an Item (`/list`)**: Listing creation form paired with a live card preview.
- **Dashboard (`/dashboard`)**: View borrowing and lending activity, manage booking status, inspect unlocked contacts, and update profile details via **Edit Profile** (synced to `aapas_user`).

---

## System Architecture

```mermaid
flowchart TD
    subgraph Pages["Next.js App Router Pages"]
        Home["/ (Landing Page)"]
        Auth["/auth (Sign In / Demo Auth)"]
        Explore["/explore (Catalog & Filters)"]
        Requests["/requests (Needs Board)"]
        List["/list (Create Listing)"]
        Detail["/listing/[id] (Item Detail)"]
        Checkout["/checkout/[id] (QR & Receipt)"]
        Dashboard["/dashboard (Borrow / Lend)"]
    end

    subgraph Modules["Key Feature Modules"]
        AI["AiRentalAssistant\n(Zero-key NLP Finder)"]
        Card["ListingCard\n(Catalog & Rent Now)"]
        Profile["Member Profile Modal\n(Trust & Verification)"]
        Thread["Offer Reply Thread\n(Rate, Message & Photo)"]
        Bill["CheckoutClient\n(Inline SVG QR & Receipt)"]
    end

    subgraph Data["Data & Persistence Layer"]
        Mock["lib/mock-data.ts\n(18 Listings, 12 Users, 6 Areas)"]
        Storage["localStorage (Demo Mode)\n• aapas_demo_bookings\n• aapas_demo_requests\n• aapas_user / aapas_token"]
        Api["lib/api.ts\n(Optional REST API Fallback)"]
    end

    Home --> Card
    Explore --> Card
    Explore --> AI
    Explore --> Profile
    Card --> Detail
    Card --> Checkout
    Checkout --> Bill
    Requests --> Thread
    Requests --> Profile
    Dashboard --> Profile
    List --> Card
    Auth --> Storage

    Explore --> Mock
    Explore -. optional .-> Api
    Detail --> Mock
    Checkout --> Mock
    Bill --> Storage
    Thread --> Storage
    Dashboard --> Storage
    Dashboard -. optional .-> Api
```

---

## User Flows

```text
PATH A — Renting an Item (Happy Path)
  [ /explore or / ]
         │
         ├──► Browse 18-item Kolkata catalog (filters, search, Member Profile modal)
         └──► Ask AAPAS AI ("Camera under ₹1,000/day") ──► "Best Value" matches
         │
         ▼
  Click "Rent Now" on ListingCard
         │
         ▼
  [ /checkout/[id] ]
         ├── Pick Start & End Dates (auto-calculates days & itemized bill)
         ├── Select Payment Method (UPI / QR Scan • Card • Cash at Pickup)
         └── Scan inline SVG UPI QR (aapas.rentals@okhdfcbank) → "I've Paid — Confirm Booking"
         │
         ▼
  Booking Confirmed • Payment Receipt
         ├── Booking ID (AAP-YYYY-XXXX) & Itemized Bill Table
         ├── Unlocked Owner Contact Card (phone revealed) + Booking QR Pass
         ├── Saved to localStorage (aapas_demo_bookings)
         └── Print / Save Bill  ──►  [ /dashboard ]

PATH B — Unmet Demand (Needs Board)
  Item not found on [ /explore ]
         │
         ▼
  [ /requests ] (Item Requests • Needs Board)
         ├── Post open request (item, category, area, budget, dates)
         ├── Lender opens request → replies with daily rate + message + photo
         │   (local FileReader upload up to 2 MB or image URL)
         └── Persisted to localStorage (aapas_demo_requests)
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.5.3` (App Router, Turbopack) |
| UI Library | React `19.3.1` |
| Language | TypeScript `5.x` |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) |
| Icons | `lucide-react` `^1.94.0` |
| Typography | `Plus Jakarta Sans` (headings) & `Inter` (body) via `next/font/google` |
| Linting | ESLint `10.x` with `eslint-config-next` `16.5.3` |
| Persistence | `localStorage` Demo Mode + optional REST API (`NEXT_PUBLIC_API_URL`) |

---

## AAPAS Editorial Design System

Defined as CSS custom properties in `app/globals.css`:

| Token | Name | Hex | Usage |
| --- | --- | --- | --- |
| `--color-navy` | Navy | `#1B2A4A` | Primary headings, buttons, active tabs, QR foreground |
| `--color-cream` | Warm Cream | `#FAF6F0` | Page canvas background, soft callout fills |
| `--color-beige` | Soft Beige | `#F0E8DC` | Table headers, tag/tab surfaces, placeholder panels |
| `--color-gold` | Gold | `#C9963E` | Eyebrow accents, map pins, star ratings, primary checkout CTA |
| `--color-verified` | Verified Green | `#2A7B5F` | Verified badges, unlocked contact banners, waived fee pills |
| `--color-border` | Sand Line | `#E2D9CC` | Card borders, dividers, subtle input outlines |

---

## Project Structure

```text
aapas-rental-marketplace/
├── app/
│   ├── auth/page.tsx               # Sign in / Demo account entry
│   ├── checkout/[id]/page.tsx      # Checkout route (supports string & numeric IDs)
│   ├── dashboard/page.tsx          # Borrowing, lending & profile dashboard
│   ├── explore/page.tsx            # Hyperlocal Kolkata catalog & AI finder
│   ├── list/page.tsx               # List an item with live card preview
│   ├── listing/[id]/page.tsx       # Individual listing details page
│   ├── requests/page.tsx           # Two-way Item Requests • Needs Board
│   ├── globals.css                 # Tailwind v4 theme & AAPAS color tokens
│   ├── layout.tsx                  # Root layout & Google Fonts
│   └── page.tsx                    # Editorial landing page
├── components/
│   ├── AapasLogo.tsx               # Brand logo component
│   ├── AiRentalAssistant.tsx       # Zero-key natural-language rental finder
│   ├── AuthClient.tsx              # Auth & Demo Mode login handler
│   ├── CheckoutClient.tsx          # Dates, UPI SVG QR, bill summary & receipt
│   ├── DashboardClient.tsx         # Borrowing/lending tabs & Edit Profile
│   ├── ExploreClient.tsx           # Area/category/price filters & search grid
│   ├── Footer.tsx                  # Site footer
│   ├── HowItWorksSection.tsx       # Landing page steps section
│   ├── ListingBookingPanel.tsx     # Detail page booking sidebar
│   ├── ListingCard.tsx             # Reusable rental card wired to /checkout/[id]
│   ├── ListItemForm.tsx            # Listing form with live preview
│   ├── Navbar.tsx                  # Responsive top navigation bar
│   ├── PopularListingsSection.tsx  # Landing page neighborhood tabs grid
│   ├── RequestsClient.tsx          # Needs board & photo-enabled reply threads
│   ├── SafeImage.tsx               # Resilient image wrapper
│   └── SearchBar.tsx               # Hero/header search control
├── lib/
│   ├── api.ts                      # Optional REST API client & session helpers
│   └── mock-data.ts                # 6 Kolkata areas, 8 categories, 12 users, 18 listings
├── backend/                        # Optional backend service directory
├── eslint.config.mjs
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Getting Started Locally

```bash
git clone https://github.com/sayantani-aiml/aapas-rental-marketplace.git
cd aapas-rental-marketplace
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Mode Notes
- **No `.env` keys or external services are required** to run the full frontend experience.
- `Ask AAPAS AI`, `Checkout / UPI QR`, `Item Requests`, `Edit Profile`, and `Auth` all run client-side using `lib/mock-data.ts` and browser `localStorage`:
  - `aapas_demo_bookings` — confirmed checkout receipts
  - `aapas_demo_requests` — posted requests and lender offer replies (including base64 photos)
  - `aapas_user` / `aapas_token` — active demo user session and profile edits
- To point the optional REST client in `lib/api.ts` at a backend server, set `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:5000`).

### Verification Commands

```bash
npx tsc --noEmit   # Type-check with TypeScript
npm run lint       # Run ESLint across the repository
npm run build      # Create a production Next.js build
```

---

## Team

Built for Kolkata by **Team AAPAS** — *Zarooratein, Aapas Mein.*
