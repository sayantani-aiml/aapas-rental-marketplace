"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  Lock,
  MapPin,
  Package,
  Pencil,
  Phone,
  Plus,
  Star,
  User,
  X,
} from "lucide-react";
import { SafeImage } from "@/components/SafeImage";
import {
  ApiError,
  getMe,
  getMyBookings,
  getStoredToken,
  logoutUser,
  updateBookingStatus,
  type ApiBooking,
  type ApiUser,
  type BookingStatus,
} from "@/lib/api";

const STATUS_STYLES: Record<BookingStatus, string> = {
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

function formatDateRange(startIso: string, endIso: string): string {
  const fmt = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  });
  return `${fmt.format(new Date(startIso))} – ${fmt.format(new Date(endIso))}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const KOLKATA_HUBS = [
  "Salt Lake / Sector V",
  "Jadavpur & JU",
  "College Street",
  "Gariahat",
  "New Town",
  "Howrah / Shibpur",
] as const;

interface MemberProfileView {
  name: string;
  collegeOrArea: string;
  roleLabel: "Owner" | "Borrower";
  bookingStatus: BookingStatus;
  phone: string;
  rating: string;
  completedRentals: number;
  onTimeRate: string;
}

const UNLOCKED_CONTACT_STATUSES: ReadonlySet<BookingStatus> = new Set([
  "APPROVED",
  "ACTIVE",
  "RETURNED",
]);

const DEMO_MEMBER_DETAILS: Record<
  string,
  { phone: string; rating: string; completedRentals: number; onTimeRate: string }
> = {
  "Ananya Sen": {
    phone: "+91 98301 45210",
    rating: "4.9",
    completedRentals: 8,
    onTimeRate: "100%",
  },
  "Sneha Roy": {
    phone: "+91 98312 67490",
    rating: "4.8",
    completedRentals: 5,
    onTimeRate: "100%",
  },
  "Ritwik Mukherjee": {
    phone: "+91 90514 23876",
    rating: "4.9",
    completedRentals: 11,
    onTimeRate: "98%",
  },
  "Priyadarshini Das": {
    phone: "+91 98745 10932",
    rating: "4.7",
    completedRentals: 4,
    onTimeRate: "100%",
  },
  "Debdeep Ghosh": {
    phone: "+91 89103 55241",
    rating: "4.9",
    completedRentals: 7,
    onTimeRate: "100%",
  },
};

function buildMemberProfile(
  member: { id?: number; name: string; collegeOrArea?: string | null } | undefined,
  fallbackArea: string,
  roleLabel: "Owner" | "Borrower",
  bookingStatus: BookingStatus
): MemberProfileView {
  const name = member?.name?.trim() || "AAPAS Member";
  const collegeOrArea =
    member?.collegeOrArea?.trim() || fallbackArea || "Kolkata";
  const known = DEMO_MEMBER_DETAILS[name];
  return {
    name,
    collegeOrArea,
    roleLabel,
    bookingStatus,
    phone: known?.phone ?? "+91 98301 45210",
    rating: known?.rating ?? "4.9",
    completedRentals: known?.completedRentals ?? 6,
    onTimeRate: known?.onTimeRate ?? "100%",
  };
}

const DEFAULT_DEMO_USER: ApiUser = {
  id: 1,
  name: "Arjun Chatterjee",
  email: "arjun@aapas.demo",
  collegeOrArea: "Salt Lake / Sector V",
  phone: "9876543210",
  createdAt: "2024-08-15T10:00:00.000Z",
};

function readStoredDemoUser(): ApiUser {
  if (typeof window === "undefined") return DEFAULT_DEMO_USER;
  try {
    const raw = window.localStorage.getItem("aapas_user");
    if (!raw) return DEFAULT_DEMO_USER;
    const parsed = JSON.parse(raw) as Partial<ApiUser>;
    return {
      id: typeof parsed.id === "number" ? parsed.id : DEFAULT_DEMO_USER.id,
      name: parsed.name || DEFAULT_DEMO_USER.name,
      email: parsed.email || DEFAULT_DEMO_USER.email,
      collegeOrArea: parsed.collegeOrArea || DEFAULT_DEMO_USER.collegeOrArea,
      phone: parsed.phone || DEFAULT_DEMO_USER.phone,
      createdAt: parsed.createdAt || DEFAULT_DEMO_USER.createdAt,
    };
  } catch {
    return DEFAULT_DEMO_USER;
  }
}

function daysFromNowIso(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString();
}

function createDemoBorrowings(): ApiBooking[] {
  return [
    {
      id: 901,
      listingId: 2,
      borrowerId: 1,
      startDate: daysFromNowIso(2),
      endDate: daysFromNowIso(5),
      totalPrice: 4500,
      status: "PENDING",
      createdAt: daysFromNowIso(-1),
      listing: {
        id: 2,
        ownerId: 2,
        title: 'MacBook Pro 14" M2',
        description:
          "M2 Pro (16GB RAM, 512GB SSD) with MagSafe charger and protective sleeve.",
        category: "Laptops & Tech",
        dailyRate: 1500,
        securityDeposit: 8000,
        area: "Jadavpur & JU",
        imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
        isAvailable: true,
        createdAt: daysFromNowIso(-30),
        owner: {
          id: 2,
          name: "Ananya Sen",
          collegeOrArea: "Jadavpur University",
        },
      },
    },
    {
      id: 902,
      listingId: 4,
      borrowerId: 1,
      startDate: daysFromNowIso(-1),
      endDate: daysFromNowIso(2),
      totalPrice: 1350,
      status: "ACTIVE",
      createdAt: daysFromNowIso(-4),
      listing: {
        id: 4,
        ownerId: 4,
        title: "Quechua 4-Person Tent",
        description:
          "Waterproof Quechua Arpenaz 4-person dome tent with pegs and carry bag.",
        category: "Outdoor & Travel",
        dailyRate: 450,
        securityDeposit: 1500,
        area: "Gariahat",
        imageUrl: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80",
        isAvailable: true,
        createdAt: daysFromNowIso(-40),
        owner: {
          id: 4,
          name: "Sneha Roy",
          collegeOrArea: "Gariahat",
        },
      },
    },
    {
      id: 903,
      listingId: 3,
      borrowerId: 1,
      startDate: daysFromNowIso(-10),
      endDate: daysFromNowIso(-7),
      totalPrice: 150,
      status: "RETURNED",
      createdAt: daysFromNowIso(-12),
      listing: {
        id: 3,
        ownerId: 3,
        title: "Casio fx-991EX Scientific Calculator",
        description: "Exam-approved ClassWiz non-programmable scientific calculator.",
        category: "Academic Essentials",
        dailyRate: 50,
        securityDeposit: 300,
        area: "College Street",
        imageUrl: "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80",
        isAvailable: true,
        createdAt: daysFromNowIso(-60),
        owner: {
          id: 3,
          name: "Ritwik Mukherjee",
          collegeOrArea: "Presidency University",
        },
      },
    },
  ];
}

function createDemoLending(): ApiBooking[] {
  return [
    {
      id: 951,
      listingId: 1,
      borrowerId: 6,
      startDate: daysFromNowIso(1),
      endDate: daysFromNowIso(3),
      totalPrice: 2400,
      status: "PENDING",
      createdAt: daysFromNowIso(-1),
      listing: {
        id: 1,
        ownerId: 1,
        title: "Sony Alpha A7III",
        description:
          "Full-frame mirrorless camera body with 28–70mm kit lens and 2 batteries.",
        category: "Cameras & Optics",
        dailyRate: 1200,
        securityDeposit: 5000,
        area: "Salt Lake / Sector V",
        imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
        isAvailable: true,
        createdAt: daysFromNowIso(-45),
      },
      borrower: {
        id: 6,
        name: "Priyadarshini Das",
        collegeOrArea: "Jadavpur University",
      },
    },
    {
      id: 952,
      listingId: 5,
      borrowerId: 3,
      startDate: daysFromNowIso(0),
      endDate: daysFromNowIso(2),
      totalPrice: 1400,
      status: "APPROVED",
      createdAt: daysFromNowIso(-2),
      listing: {
        id: 5,
        ownerId: 1,
        title: "Epson Projector",
        description: "Bright Full-HD Epson classroom/home projector with HDMI cable.",
        category: "Audio & Projection",
        dailyRate: 700,
        securityDeposit: 2500,
        area: "Salt Lake / Sector V",
        imageUrl: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=900&q=80",
        isAvailable: true,
        createdAt: daysFromNowIso(-50),
      },
      borrower: {
        id: 3,
        name: "Ritwik Mukherjee",
        collegeOrArea: "College Street",
      },
    },
    {
      id: 953,
      listingId: 6,
      borrowerId: 5,
      startDate: daysFromNowIso(-2),
      endDate: daysFromNowIso(1),
      totalPrice: 450,
      status: "ACTIVE",
      createdAt: daysFromNowIso(-4),
      listing: {
        id: 6,
        ownerId: 1,
        title: "DSLR Tripod",
        description: "Sturdy aluminium tripod extending to 65 inches.",
        category: "Accessories",
        dailyRate: 150,
        securityDeposit: 500,
        area: "Salt Lake / Sector V",
        imageUrl: "https://images.unsplash.com/photo-1536245802005-4ac4ba836e84?auto=format&fit=crop&w=900&q=80",
        isAvailable: true,
        createdAt: daysFromNowIso(-35),
      },
      borrower: {
        id: 5,
        name: "Debdeep Ghosh",
        collegeOrArea: "Salt Lake / Sector V",
      },
    },
    {
      id: 954,
      listingId: 1,
      borrowerId: 2,
      startDate: daysFromNowIso(-9),
      endDate: daysFromNowIso(-6),
      totalPrice: 3600,
      status: "RETURNED",
      createdAt: daysFromNowIso(-11),
      listing: {
        id: 1,
        ownerId: 1,
        title: "Sony Alpha A7III",
        description:
          "Full-frame mirrorless camera body with 28–70mm kit lens and 2 batteries.",
        category: "Cameras & Optics",
        dailyRate: 1200,
        securityDeposit: 5000,
        area: "Salt Lake / Sector V",
        imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
        isAvailable: true,
        createdAt: daysFromNowIso(-45),
      },
      borrower: {
        id: 2,
        name: "Ananya Sen",
        collegeOrArea: "Jadavpur University",
      },
    },
  ];
}

export function DashboardClient() {
  const router = useRouter();
  const [user, setUser] = useState<ApiUser | null>(null);
  const [borrowings, setBorrowings] = useState<ApiBooking[]>([]);
  const [lendingRequests, setLendingRequests] = useState<ApiBooking[]>([]);
  const [activeTab, setActiveTab] = useState<"borrowing" | "lending">(
    "borrowing"
  );
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionId, setActionId] = useState<number | null>(null);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formArea, setFormArea] = useState<string>(KOLKATA_HUBS[0]);
  const [formPhone, setFormPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] =
    useState<MemberProfileView | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!isEditOpen && !selectedMember) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (selectedMember) {
          setSelectedMember(null);
        } else if (isEditOpen) {
          setIsEditOpen(false);
          setFormError(null);
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEditOpen, selectedMember]);

  function openEditModal() {
    setFormName(user?.name ?? "");
    setFormEmail(user?.email ?? "");
    setFormArea(user?.collegeOrArea ?? KOLKATA_HUBS[0]);
    setFormPhone(user?.phone ?? "");
    setFormError(null);
    setIsEditOpen(true);
  }

  function closeEditModal() {
    setIsEditOpen(false);
    setFormError(null);
  }

  function handleSaveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = formName.trim();
    const trimmedEmail = formEmail.trim();
    const trimmedArea = formArea.trim();
    const trimmedPhone = formPhone.trim();

    if (!trimmedName || !trimmedEmail || !trimmedArea || !trimmedPhone) {
      setFormError(
        "Please fill in Full Name, Email, College / Area, and Phone Number."
      );
      return;
    }

    const baseUser = user ?? DEFAULT_DEMO_USER;
    const updatedUser: ApiUser = {
      ...baseUser,
      name: trimmedName,
      email: trimmedEmail,
      collegeOrArea: trimmedArea,
      phone: trimmedPhone,
    };

    setUser(updatedUser);
    try {
      window.localStorage.setItem("aapas_user", JSON.stringify(updatedUser));
      window.dispatchEvent(new Event("aapas-auth-change"));
    } catch {
      // Ignore storage write errors in restricted contexts
    }

    setIsEditOpen(false);
    setFormError(null);
    setToastMessage("Profile updated.");
  }

  const areaOptions = useMemo(() => {
    const hubs: string[] = [...KOLKATA_HUBS];
    if (formArea && !hubs.includes(formArea)) {
      hubs.unshift(formArea);
    }
    return hubs;
  }, [formArea]);

  const refreshBookings = useCallback(async () => {
    const data = await getMyBookings();
    setBorrowings(data.borrowing ?? []);
    setLendingRequests(data.lending ?? []);
  }, []);

  useEffect(() => {
    let active = true;

    function loadDemoState() {
      if (!active) return;
      setIsDemoMode(true);
      setUser(readStoredDemoUser());
      setBorrowings(createDemoBorrowings());
      setLendingRequests(createDemoLending());
      setErrorMessage(null);
      setIsLoading(false);
    }

    async function loadDashboard() {
      const token = getStoredToken();
      if (!token) {
        router.replace("/auth");
        return;
      }

      if (token === "demo-token") {
        loadDemoState();
        return;
      }

      setIsLoading(true);
      setErrorMessage(null);
      try {
        const [{ user: me }, bookings] = await Promise.all([
          getMe(),
          getMyBookings(),
        ]);
        if (!active) return;
        setIsDemoMode(false);
        setUser(me);
        setBorrowings(bookings.borrowing ?? []);
        setLendingRequests(bookings.lending ?? []);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          logoutUser();
          router.replace("/auth");
          return;
        }
        // Backend unreachable: fall back gracefully to local demo state
        loadDemoState();
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [router]);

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

  async function handleStatusUpdate(bookingId: number, status: BookingStatus) {
    setErrorMessage(null);
    setActionId(bookingId);

    const applyLocalUpdate = () => {
      setBorrowings((prev) =>
        prev.map((item) => (item.id === bookingId ? { ...item, status } : item))
      );
      setLendingRequests((prev) =>
        prev.map((item) => (item.id === bookingId ? { ...item, status } : item))
      );
    };

    if (isDemoMode) {
      applyLocalUpdate();
      setActionId(null);
      return;
    }

    try {
      await updateBookingStatus(bookingId, status);
      await refreshBookings();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logoutUser();
        router.replace("/auth");
        return;
      }
      setIsDemoMode(true);
      applyLocalUpdate();
    } finally {
      setActionId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-24 animate-pulse rounded-2xl border border-border bg-surface" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />
        </div>
        <div className="mt-8 space-y-3">
          <div className="h-24 animate-pulse rounded-2xl border border-border bg-surface" />
          <div className="h-24 animate-pulse rounded-2xl border border-border bg-surface" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Compact User Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-base font-bold text-surface">
            {getInitials(user?.name ?? "AAPAS")}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-navy sm:text-2xl">
                {user?.name ?? "AAPAS Member"}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-verified/25 bg-[#E6F3EE] px-2.5 py-0.5 text-xs font-semibold text-verified">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified Student
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-beige px-2.5 py-0.5 font-medium text-navy">
                <MapPin className="h-3 w-3 text-gold" aria-hidden="true" />
                {user?.collegeOrArea ?? "Kolkata"}
              </span>
              {user?.phone && <span>{user.phone}</span>}
              {user?.email && <span>· {user.email}</span>}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openEditModal}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-cream px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-beige focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Profile
          </button>

          <Link
            href="/list"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            List an Item
          </Link>
        </div>
      </div>

      {/* Success toast banner */}
      {toastMessage && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between gap-2.5 rounded-xl border border-verified/30 bg-[#E6F3EE] px-4 py-3 text-sm font-medium text-verified"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {toastMessage}
          </span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer rounded-lg p-1 text-verified transition-colors hover:bg-verified/10"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Inline error banner */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      )}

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
          {borrowings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-beige/60 px-6 py-12 text-center">
              <p className="text-sm font-semibold text-navy">
                No borrowing requests yet
              </p>
              <p className="mt-1 text-xs text-text-muted">
                Browse Kolkata listings to request cameras, laptops, or exam
                gear.
              </p>
              <Link
                href="/explore"
                className="mt-4 inline-flex items-center rounded-full bg-navy px-5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-navy-hover"
              >
                Explore Rentals
              </Link>
            </div>
          ) : (
            borrowings.map((item) => {
              const busy = actionId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E2D9CC] bg-white p-5 transition-all duration-200 hover:border-[#1B2A4A]/25 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5 sm:items-center">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2D9CC] bg-[#F0E8DC]">
                      <SafeImage
                        src={item.listing.imageUrl}
                        alt={item.listing.title}
                        category={item.listing.category}
                        title={item.listing.title}
                        compact
                        showFallbackTitle={false}
                      />
                    </div>
                    <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-bold text-navy">
                        {item.listing.title}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${STATUS_STYLES[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                      <span className="inline-flex items-center gap-1">
                        Owner:{" "}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedMember(
                              buildMemberProfile(
                                item.listing.owner,
                                item.listing.area,
                                "Owner",
                                item.status
                              )
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-navy underline-offset-2 transition-colors hover:text-slate-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                        >
                          <User className="h-3 w-3" aria-hidden="true" />
                          {item.listing.owner?.name ?? "AAPAS Member"}
                        </button>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin
                          className="h-3.5 w-3.5 text-gold"
                          aria-hidden="true"
                        />
                        {item.listing.area}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDateRange(item.startDate, item.endDate)}
                      </span>
                    </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="text-lg font-bold text-navy tabular-nums">
                        ₹{formatINR(item.totalPrice)}
                      </p>
                      <p className="text-[11px] text-text-muted tabular-nums">
                        + ₹{formatINR(item.listing.securityDeposit)} refundable
                        deposit
                      </p>
                    </div>

                    {item.status === "PENDING" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusUpdate(item.id, "CANCELLED")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-cream px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {busy && (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        )}
                        Cancel Request
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab Content: Lending */}
      {activeTab === "lending" && (
        <div role="tabpanel" aria-label="Lending" className="mt-5 space-y-3">
          {lendingRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-beige/60 px-6 py-12 text-center">
              <p className="text-sm font-semibold text-navy">
                No incoming lending requests yet
              </p>
              <p className="mt-1 text-xs text-text-muted">
                List idle gear to start receiving requests from verified
                neighbors.
              </p>
              <Link
                href="/list"
                className="mt-4 inline-flex items-center rounded-full bg-navy px-5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-navy-hover"
              >
                List an Item
              </Link>
            </div>
          ) : (
            lendingRequests.map((req) => {
              const busy = actionId === req.id;
              return (
                <div
                  key={req.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E2D9CC] bg-white p-5 transition-all duration-200 hover:border-[#1B2A4A]/25 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5 sm:items-center">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2D9CC] bg-[#F0E8DC]">
                      <SafeImage
                        src={req.listing.imageUrl}
                        alt={req.listing.title}
                        category={req.listing.category}
                        title={req.listing.title}
                        compact
                        showFallbackTitle={false}
                      />
                    </div>
                    <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-bold text-navy">
                        {req.listing.title}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${STATUS_STYLES[req.status]}`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                      <span className="inline-flex items-center gap-1">
                        Borrower:{" "}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedMember(
                              buildMemberProfile(
                                req.borrower,
                                req.listing.area,
                                "Borrower",
                                req.status
                              )
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-navy underline-offset-2 transition-colors hover:text-slate-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                        >
                          <User className="h-3 w-3" aria-hidden="true" />
                          {req.borrower?.name ?? "AAPAS Member"}
                        </button>
                      </span>
                      {req.borrower?.collegeOrArea && (
                        <span>{req.borrower.collegeOrArea}</span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDateRange(req.startDate, req.endDate)}
                      </span>
                    </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="text-lg font-bold text-navy tabular-nums">
                        ₹{formatINR(req.totalPrice)}
                      </p>
                      <p className="text-[11px] text-text-muted tabular-nums">
                        ₹{formatINR(req.listing.securityDeposit)} deposit
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {req.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleStatusUpdate(req.id, "APPROVED")
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busy && (
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            )}
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleStatusUpdate(req.id, "REJECTED")
                            }
                            className="cursor-pointer rounded-xl border border-border bg-cream px-3.5 py-2 text-xs font-semibold text-text transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {req.status === "APPROVED" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(req.id, "ACTIVE")}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {busy && (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          )}
                          Mark Handed Over
                        </button>
                      )}

                      {req.status === "ACTIVE" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(req.id, "RETURNED")}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-verified px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-verified/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {busy && (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          )}
                          Mark Returned
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4 backdrop-blur-[2px]"
          onClick={closeEditModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            className="w-full max-w-md rounded-2xl border border-border bg-cream p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="edit-profile-title"
                  className="text-lg font-bold text-navy"
                >
                  Edit Profile
                </h2>
                <p className="mt-0.5 text-xs text-text-muted">
                  Update your contact details and Kolkata hub.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-text-muted transition-colors hover:bg-beige hover:text-navy"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="edit-profile-name"
                  className="mb-1.5 block text-xs font-semibold text-navy"
                >
                  Full Name
                </label>
                <input
                  id="edit-profile-name"
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-navy placeholder:text-text-muted/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-profile-email"
                  className="mb-1.5 block text-xs font-semibold text-navy"
                >
                  Email
                </label>
                <input
                  id="edit-profile-email"
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-navy placeholder:text-text-muted/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-profile-area"
                  className="mb-1.5 block text-xs font-semibold text-navy"
                >
                  College / Kolkata Area
                </label>
                <select
                  id="edit-profile-area"
                  value={formArea}
                  onChange={(e) => setFormArea(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-navy focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
                >
                  {areaOptions.map((hub) => (
                    <option key={hub} value={hub}>
                      {hub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-profile-phone"
                  className="mb-1.5 block text-xs font-semibold text-navy"
                >
                  Phone Number
                </label>
                <input
                  id="edit-profile-phone"
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-navy placeholder:text-text-muted/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="cursor-pointer rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-beige"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-navy px-5 py-2 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Member Profile Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedMember(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-profile-title"
            className="w-full max-w-md rounded-2xl border border-border bg-cream p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy text-lg font-bold text-cream">
                  {getInitials(selectedMember.name)}
                </div>
                <div>
                  <h2
                    id="member-profile-title"
                    className="text-lg font-bold text-navy"
                  >
                    {selectedMember.name}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-verified/25 bg-[#E6F3EE] px-2.5 py-0.5 text-[11px] font-semibold text-verified">
                      <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                      Verified Student
                    </span>
                    <span className="rounded-full border border-border bg-beige px-2 py-0.5 text-[11px] font-medium text-text-muted">
                      {selectedMember.roleLabel}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-text-muted transition-colors hover:bg-beige hover:text-navy"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-navy">
              <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              {selectedMember.collegeOrArea}
            </div>

            {/* Trust Stats Row */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-border bg-surface p-3 text-center">
                <div className="inline-flex items-center justify-center gap-1 text-base font-bold text-navy tabular-nums">
                  <Star
                    className="h-3.5 w-3.5 fill-gold text-gold"
                    aria-hidden="true"
                  />
                  {selectedMember.rating}
                </div>
                <p className="mt-0.5 text-[11px] text-text-muted">Rating</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-3 text-center">
                <p className="text-base font-bold text-navy tabular-nums">
                  {selectedMember.completedRentals}
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  Completed Rentals
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-3 text-center">
                <p className="text-base font-bold text-verified tabular-nums">
                  {selectedMember.onTimeRate}
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  On-Time Return
                </p>
              </div>
            </div>

            {/* Phone Number Privacy Section */}
            <div className="mt-5">
              <p className="mb-1.5 text-xs font-semibold text-navy">
                Contact Number
              </p>
              {UNLOCKED_CONTACT_STATUSES.has(selectedMember.bookingStatus) ? (
                <div className="rounded-xl border border-verified/30 bg-[#E6F3EE] p-3.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-navy tabular-nums">
                    <Phone
                      className="h-4 w-4 text-verified"
                      aria-hidden="true"
                    />
                    {selectedMember.phone}
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-verified">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified Booking — Contact Unlocked
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 rounded-xl border border-border bg-beige p-3.5">
                  <Lock
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-relaxed text-navy">
                    Phone number is hidden until the booking is approved for
                    safety.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="cursor-pointer rounded-full bg-navy px-5 py-2 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
