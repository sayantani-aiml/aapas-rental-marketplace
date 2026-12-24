# AAPAS — Zarooratein, Aapas Mein.

A peer-to-peer rental marketplace built for Kolkata students and neighbors to borrow and lend everyday gear—cameras, laptops, exam calculators, projectors, camping tents, and accessories—across local hubs like **Jadavpur & JU**, **Salt Lake / Sector V**, **College Street**, and **Gariahat**.

---

## Screenshots

<!-- Drop your screenshot files into `docs/screenshots/` and update the filenames below if needed. -->

| Home Page | Explore Rentals |
| :---: | :---: |
| ![Home page screenshot](docs/screenshots/home.png) | ![Explore page screenshot](docs/screenshots/explore.png) |
| *Landing hero, search bar, trust strip & neighborhood tabs* | *Search, Kolkata area filters, category pills & price slider* |

| Listing Detail & Cost Calculator | List an Item Form |
| :---: | :---: |
| ![Listing detail page screenshot](docs/screenshots/listing-detail.png) | ![List an item form screenshot](docs/screenshots/list-item.png) |
| *Item photo, owner info, date-range picker & live ₹ cost breakdown* | *Listing form with condition tags, image URL/upload & live card preview* |

---

## Features

- **Landing Page (`/`)**: Hero showcase, quick search bar with area and date inputs, category chips, trust strip, neighborhood-filtered popular listings, and "How It Works" walkthrough.
- **Explore Marketplace (`/explore`)**: Live keyword search, Kolkata area filter pills, category filters, max daily price slider, sorting (recommended, price, rating), and responsive mobile filter drawer.
- **Listing Detail & Booking Request (`/listing/[id]`)**: Full-bleed item photo, pickup area, description, included highlights, verified owner profile, native `<input type="date" />` date-range picker, live cost calculator (`days * dailyPrice + deposit`), validation, and confirmation state.
- **List an Item (`/list`)**: Form for title, category, Kolkata area, `₹/day` rate, refundable deposit, condition tag (`Like New`, `Excellent`, `Good`), description, image URL or local file upload preview, and a live listing card preview.
- **Backend REST API (`backend/`)**: Express + Prisma + PostgreSQL API supporting JWT authentication, listing CRUD, and role-based booking status transitions with date-overlap validation.

---

## Architecture Notes

This repository contains two parts:

1. **Frontend (repository root)**: **Next.js 16** (App Router, `cacheComponents: true`), **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Lucide React**.
   - Routes live under `app/` (`app/page.tsx`, `app/explore/page.tsx`, `app/listing/[id]/page.tsx`, `app/list/page.tsx`).
   - Reusable UI and client components live under `components/`.
   - Currently powered by typed mock data in `lib/mock-data.ts` (`MOCK_LISTINGS`, `MOCK_USERS`, `KOLKATA_AREAS`, `LISTING_CATEGORIES`) with static prerendering for `/listing/[id]` via `generateStaticParams`.
   - Design tokens (navy `#1B2A4A`, cream `#FAF6F0`, beige `#F0E8DC`, gold `#C9963E`, verified `#2A7B5F`) and fonts (`Plus Jakarta Sans` & `Inter`) are configured in `app/globals.css` and `app/layout.tsx`.

2. **Backend (`backend/`)**: **Node.js**, **Express 4**, **Prisma ORM 6**, **PostgreSQL**, **bcryptjs**, and **JWT**.
   - Layered structure: `routes/` → `controllers/` → Prisma (`src/lib/prisma.js`), with `middleware/requireAuth.js` and `middleware/errorHandler.js`.
   - Prisma schema (`backend/prisma/schema.prisma`) defines `User`, `Listing`, and `Booking` models plus the `BookingStatus` enum (`PENDING`, `APPROVED`, `ACTIVE`, `RETURNED`, `REJECTED`, `CANCELLED`).
   - Full request/response specification, status transition rules, and overlap logic are documented in [`backend/API_CONTRACT.md`](backend/API_CONTRACT.md).

```text
aapas-rental-marketplace/
├── app/
│   ├── explore/page.tsx          # Search & filter marketplace page
│   ├── list/page.tsx             # "List an Item" page
│   ├── listing/[id]/page.tsx     # Dynamic listing detail & booking page
│   ├── globals.css               # Tailwind v4 theme tokens & typography
│   ├── layout.tsx                # Root layout & Google fonts
│   └── page.tsx                  # Landing page
├── components/
│   ├── AapasLogo.tsx
│   ├── ExploreClient.tsx         # Interactive search/filter/sort UI
│   ├── Footer.tsx
│   ├── HowItWorksSection.tsx
│   ├── ListItemForm.tsx          # Listing creation form & live preview
│   ├── ListingBookingPanel.tsx   # Date picker, cost calculator & confirmation
│   ├── ListingCard.tsx           # Marketplace card with 4:3 photo
│   ├── Navbar.tsx
│   ├── PopularListingsSection.tsx
│   └── SearchBar.tsx
├── lib/
│   └── mock-data.ts              # Types, Kolkata hubs, categories & mock seed data
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma         # PostgreSQL schema (User, Listing, Booking)
│   │   └── seed.js               # Database seed script
│   ├── src/
│   │   ├── controllers/          # auth, listing, booking handlers
│   │   ├── lib/prisma.js
│   │   ├── middleware/           # requireAuth & errorHandler
│   │   ├── routes/               # /api/auth, /api/listings, /api/bookings
│   │   └── index.js              # Express app entrypoint
│   ├── .env.example
│   └── API_CONTRACT.md           # Complete REST API contract
├── next.config.ts
├── package.json
└── tsconfig.json
```

### Data Flow (Frontend ↔ Backend Integration Path)

```text
[Next.js App Router UI]
   │  (currently reads lib/mock-data.ts; form/booking submit in preview mode)
   ▼  (planned integration)
[Express REST API :5000]  ──►  [JWT Auth Middleware]  ──►  [Prisma Client]  ──►  [PostgreSQL]
```

> **Note**: The frontend booking request (`ListingBookingPanel`) and item creation form (`ListItemForm`) currently operate in interactive client-side preview mode so the UI can be explored without running PostgreSQL. See [`backend/API_CONTRACT.md`](backend/API_CONTRACT.md) when wiring them up to live endpoints (`POST /api/bookings`, `POST /api/listings`).

---

## Setup Instructions

### Prerequisites

- **Node.js** 20+ and **npm**
- **PostgreSQL** (only required when running the `backend/` API)

### 1. Frontend Setup (Next.js)

From the repository root:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Useful frontend scripts:

```bash
npm run build   # Create production build
npm run start   # Run production build locally
npm run lint    # Run ESLint checks
```

### 2. Backend Setup (Express + Prisma + PostgreSQL)

In a separate terminal:

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your local values:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/aapas?schema=public"
PORT=5000
JWT_SECRET="replace-with-a-strong-random-secret"
FRONTEND_URL=http://localhost:3000,http://localhost:5173
```

Generate the Prisma client, run migrations, seed sample data, and start the server:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

The API runs on [http://localhost:5000](http://localhost:5000). Verify it with:

```bash
curl http://localhost:5000/api/health
# Expected: { "status": "ok" }
```

---

## Roadmap

- Connect frontend listing pages and forms to the live Express API (`NEXT_PUBLIC_API_URL`).
- Add Sign In / Sign Up UI (`/auth`) wired to `/api/auth/login` and `/api/auth/register`.
- Build borrower/lender booking dashboard consuming `GET /api/bookings/mine` and `PATCH /api/bookings/:id/status`.
- Add cloud image uploads (e.g., Cloudinary/S3) instead of client-only file previews.
