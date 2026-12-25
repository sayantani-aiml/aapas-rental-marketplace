"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  BadgeCheck,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  ImagePlus,
  Link2,
  Lock,
  MapPin,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  SearchX,
  Send,
  ShieldCheck,
  Star,
  Tag,
  X,
} from "lucide-react";
import { SafeImage } from "@/components/SafeImage";

const STORAGE_KEY = "aapas_demo_requests";
const CHANGE_EVENT = "aapas-requests-change";
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB keeps localStorage healthy

const REQUEST_CATEGORIES = [
  "Tables & Furniture",
  "Cameras",
  "Laptops",
  "Study Gear",
  "Calculators",
  "Travel & Camping",
  "Audio",
  "Power Tools",
] as const;

const KOLKATA_AREAS = [
  "Salt Lake / Sector V",
  "Jadavpur & JU",
  "College Street",
  "Gariahat",
  "New Town",
  "Howrah / Shibpur",
] as const;

type RequestCategory = (typeof REQUEST_CATEGORIES)[number];
type KolkataArea = (typeof KOLKATA_AREAS)[number];
type StatusFilter = "all" | "open" | "has-offers";

export interface RequestReply {
  id: string;
  authorName: string;
  authorArea: string;
  verified: boolean;
  message: string;
  offeredRate: number;
  photoUrl?: string;
  createdAt: string;
}

export interface ItemRequest {
  id: string;
  title: string;
  category: RequestCategory;
  area: KolkataArea;
  datesNeeded: string;
  maxBudget: number;
  note: string;
  requesterName: string;
  requesterVerified: boolean;
  createdAt: string;
  replies: RequestReply[];
}

// Inline SVG preview for the pre-seeded LED study lamp offer so it loads reliably offline.
const SEED_LAMP_PHOTO = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" fill="none">
    <rect width="400" height="280" fill="#F0E8DC"/>
    <rect y="218" width="400" height="62" fill="#E2D9CC"/>
    <ellipse cx="205" cy="186" rx="92" ry="52" fill="#C9963E" fill-opacity="0.26"/>
    <ellipse cx="205" cy="222" rx="74" ry="11" fill="#1B2A4A" fill-opacity="0.14"/>
    <path d="M132 222c0-7 16-12 36-12h44c20 0 36 5 36 12v4H132v-4z" fill="#1B2A4A"/>
    <path d="M170 210l-18-86 68-42" stroke="#1B2A4A" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="152" cy="124" r="9" fill="#C9963E"/>
    <path d="M198 76l50-24 22 46-54 14-18-36z" fill="#1B2A4A"/>
    <path d="M214 110l56-14-6 10-44 11-6-7z" fill="#FAF6F0"/>
    <path d="M220 116l40-10 38 116H172l48-106z" fill="#C9963E" fill-opacity="0.16"/>
    <rect x="272" y="196" width="84" height="22" rx="5" fill="#1B2A4A" fill-opacity="0.88"/>
    <rect x="278" y="182" width="70" height="14" rx="4" fill="#2A7B5F"/>
    <rect x="26" y="24" width="128" height="28" rx="14" fill="#FAF6F0" stroke="#E2D9CC"/>
    <circle cx="44" cy="38" r="5" fill="#2A7B5F"/>
    <text x="56" y="42" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#1B2A4A">Warm LED · 3 Modes</text>
  </svg>`
)}`;

const SEED_REQUESTS: ItemRequest[] = [
  {
    id: "req-seed-lamp",
    title: "Warm LED Study Lamp",
    category: "Study Gear",
    area: "Jadavpur & JU",
    datesNeeded: "26 Dec – 30 Dec",
    maxBudget: 50,
    note: "Looking for a rechargeable desk lamp with warm light for late-night semester exam prep near JU 8B bus stand.",
    requesterName: "Riya Banerjee",
    requesterVerified: true,
    createdAt: "2 hours ago",
    replies: [
      {
        id: "rep-seed-lamp-1",
        authorName: "Arjun Chatterjee",
        authorArea: "Jadavpur & JU",
        verified: true,
        message:
          "I have a rechargeable warm LED study lamp with 3 brightness levels and USB-C charging. Battery lasts around 10 hours on medium — happy to hand it over near Gate 4!",
        offeredRate: 40,
        photoUrl: SEED_LAMP_PHOTO,
        createdAt: "1 hour ago",
      },
    ],
  },
  {
    id: "req-seed-lens",
    title: "50mm Prime Lens (Canon EF)",
    category: "Cameras",
    area: "Salt Lake / Sector V",
    datesNeeded: "28 Dec – 29 Dec",
    maxBudget: 300,
    note: "Need a clean 50mm f/1.8 lens for a weekend campus portrait shoot. Will handle with care and leave full refundable deposit.",
    requesterName: "Sourav Dey",
    requesterVerified: true,
    createdAt: "5 hours ago",
    replies: [],
  },
  {
    id: "req-seed-drafting",
    title: "Drafting Board / T-Scale",
    category: "Study Gear",
    area: "Howrah / Shibpur",
    datesNeeded: "27 Dec – 03 Jan",
    maxBudget: 80,
    note: "Second-year engineering drawing submission coming up. Looking for an imperial-size drafting board with T-scale near IIEST Gate.",
    requesterName: "Tania Ghosh",
    requesterVerified: true,
    createdAt: "Yesterday",
    replies: [],
  },
  {
    id: "req-seed-chairs",
    title: "Portable Folding Chair (set of 2)",
    category: "Tables & Furniture",
    area: "Gariahat",
    datesNeeded: "30 Dec – 01 Jan",
    maxBudget: 120,
    note: "Hosting a small rooftop acoustic evening with friends and need 2 sturdy foldable chairs for two nights.",
    requesterName: "Kabir Sen",
    requesterVerified: true,
    createdAt: "Yesterday",
    replies: [],
  },
];

let cachedRaw: string | null | undefined = undefined;
let cachedRequests: ItemRequest[] = SEED_REQUESTS;

function subscribeRequests(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getRequestsSnapshot(): ItemRequest[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedRequests;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedRequests = SEED_REQUESTS;
      return cachedRequests;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      cachedRequests = parsed as ItemRequest[];
      return cachedRequests;
    }
    cachedRequests = SEED_REQUESTS;
    return cachedRequests;
  } catch {
    return SEED_REQUESTS;
  }
}

function saveRequests(next: ItemRequest[]): boolean {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedRequests = next;
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

function getCurrentDemoUser(): { name: string; area: string } {
  if (typeof window === "undefined") {
    return { name: "Demo Student", area: "Jadavpur & JU" };
  }
  try {
    const raw = window.localStorage.getItem("aapas_user");
    if (!raw) return { name: "Demo Student", area: "Jadavpur & JU" };
    const parsed = JSON.parse(raw) as { name?: string; collegeOrArea?: string };
    return {
      name: parsed.name?.trim() || "Demo Student",
      area: parsed.collegeOrArea?.trim() || "Kolkata",
    };
  } catch {
    return { name: "Demo Student", area: "Jadavpur & JU" };
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

interface SelectedMember {
  name: string;
  area: string;
  verified: boolean;
}

function hashMemberName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getMemberTrustStats(name: string, activityCount: number) {
  const hash = hashMemberName(name);
  const averageRating = (4.6 + (hash % 5) * 0.1).toFixed(1);
  const completedRentals = Math.max(activityCount * 3, 4) + (hash % 7);
  const onTimeRates = [96, 97, 98, 99, 100];
  const onTimeRate = `${onTimeRates[hash % onTimeRates.length]}%`;
  const responseTimes = ["< 30 min", "< 1 hr", "< 2 hrs"];
  const responseTime = responseTimes[hash % responseTimes.length];

  return {
    averageRating,
    completedRentals,
    onTimeRate,
    responseTime,
  };
}

interface ReplyComposerProps {
  request: ItemRequest;
  onSubmitReply: (
    requestId: string,
    reply: Omit<RequestReply, "id" | "createdAt">
  ) => string | null;
}

function ReplyComposer({ request, onSubmitReply }: ReplyComposerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState("");
  const [offeredRate, setOfferedRate] = useState(String(request.maxBudget));
  const [photoMode, setPhotoMode] = useState<"upload" | "url">("upload");
  const [photoDataUrl, setPhotoDataUrl] = useState<string>("");
  const [photoUrlInput, setPhotoUrlInput] = useState<string>("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const previewSrc = photoMode === "upload" ? photoDataUrl : photoUrlInput.trim();

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPhotoError("Please select a valid image file (PNG, JPG, or WebP).");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setPhotoError("Image must be under 2 MB for browser demo storage.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setPhotoError("Could not read that image file. Try another photo or paste a URL.");
    };
    reader.readAsDataURL(file);
  }

  function clearPhoto() {
    setPhotoDataUrl("");
    setPhotoUrlInput("");
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const trimmedMsg = message.trim();
    const numericRate = Number(offeredRate);

    if (!trimmedMsg) {
      setFormError("Please write a short message about the item you can lend.");
      return;
    }
    if (!Number.isFinite(numericRate) || numericRate <= 0) {
      setFormError("Please enter a valid daily rate greater than ₹0.");
      return;
    }

    const user = getCurrentDemoUser();
    const err = onSubmitReply(request.id, {
      authorName: user.name,
      authorArea: user.area || request.area,
      verified: true,
      message: trimmedMsg,
      offeredRate: Math.round(numericRate),
      photoUrl: previewSrc || undefined,
    });

    if (err) {
      setFormError(err);
      return;
    }

    setMessage("");
    setOfferedRate(String(request.maxBudget));
    clearPhoto();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-3 rounded-xl border border-[#E2D9CC] bg-[#FAF6F0] p-4"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-[#1B2A4A]">
        Offer Your Item
      </p>

      <div>
        <label
          htmlFor={`reply-msg-${request.id}`}
          className="mb-1 block text-xs font-medium text-[#1B2A4A]"
        >
          Message
        </label>
        <textarea
          id={`reply-msg-${request.id}`}
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="I have a rechargeable LED study lamp in great condition!"
          className="w-full resize-none rounded-xl border border-[#E2D9CC] bg-white px-3 py-2 text-sm text-[#1E2430] placeholder:text-[#626875] focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`reply-rate-${request.id}`}
            className="mb-1 block text-xs font-medium text-[#1B2A4A]"
          >
            Offered Daily Rate (₹/day)
          </label>
          <input
            id={`reply-rate-${request.id}`}
            type="number"
            min={1}
            step={1}
            value={offeredRate}
            onChange={(e) => setOfferedRate(e.target.value)}
            placeholder={String(request.maxBudget)}
            className="h-10 w-full rounded-xl border border-[#E2D9CC] bg-white px-3 text-sm text-[#1E2430] tabular-nums focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
          />
        </div>

        <div>
          <span className="mb-1 block text-xs font-medium text-[#1B2A4A]">
            Photo Attachment (Optional)
          </span>
          <div className="flex h-10 items-center gap-1 rounded-xl border border-[#E2D9CC] bg-[#F0E8DC] p-1">
            <button
              type="button"
              onClick={() => {
                setPhotoMode("upload");
                setPhotoError(null);
              }}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                photoMode === "upload"
                  ? "bg-white text-[#1B2A4A] shadow-xs"
                  : "text-[#626875] hover:text-[#1B2A4A]"
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Upload File
            </button>
            <button
              type="button"
              onClick={() => {
                setPhotoMode("url");
                setPhotoError(null);
              }}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                photoMode === "url"
                  ? "bg-white text-[#1B2A4A] shadow-xs"
                  : "text-[#626875] hover:text-[#1B2A4A]"
              }`}
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              Paste URL
            </button>
          </div>
        </div>
      </div>

      {photoMode === "upload" ? (
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            id={`reply-file-${request.id}`}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full cursor-pointer text-xs text-[#626875] file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-[#E2D9CC] file:bg-[#F0E8DC] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1B2A4A] hover:file:bg-[#E2D9CC]/70"
          />
        </div>
      ) : (
        <div>
          <label htmlFor={`reply-url-${request.id}`} className="sr-only">
            Image URL
          </label>
          <input
            id={`reply-url-${request.id}`}
            type="url"
            value={photoUrlInput}
            onChange={(e) => {
              setPhotoUrlInput(e.target.value);
              setPhotoError(null);
            }}
            placeholder="https://example.com/my-item-photo.jpg"
            className="h-10 w-full rounded-xl border border-[#E2D9CC] bg-white px-3 text-xs text-[#1E2430] placeholder:text-[#626875] focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
          />
        </div>
      )}

      {photoError && (
        <p className="text-xs font-medium text-red-700">{photoError}</p>
      )}

      {previewSrc && (
        <div className="flex items-start gap-3 rounded-xl border border-[#E2D9CC] bg-white p-2.5">
          <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[#E2D9CC] bg-[#F0E8DC]">
            <SafeImage
              src={previewSrc}
              alt="Offer attachment preview"
              category={request.category}
              title={request.title}
              compact
              showFallbackTitle={false}
            />
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pt-1">
            <p className="truncate text-xs font-medium text-[#1B2A4A]">
              Photo attached &amp; ready
            </p>
            <button
              type="button"
              onClick={clearPhoto}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2D9CC] bg-[#F0E8DC] px-2 py-1 text-[11px] font-semibold text-[#1B2A4A] transition-colors hover:bg-[#E2D9CC]"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>
      )}

      {formError && (
        <p className="text-xs font-medium text-red-700">{formError}</p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1B2A4A] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#121D35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send Offer Reply
        </button>
      </div>
    </form>
  );
}

export function RequestsClient() {
  const requests = useSyncExternalStore(
    subscribeRequests,
    getRequestsSnapshot,
    () => SEED_REQUESTS
  );

  // Seed localStorage once on mount when empty so demo data is persisted right away.
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_REQUESTS));
      }
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, []);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [areaFilter, setAreaFilter] = useState<"All Kolkata" | KolkataArea>(
    "All Kolkata"
  );
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "req-seed-lamp": true,
  });
  const [selectedMember, setSelectedMember] = useState<SelectedMember | null>(
    null
  );

  // Post a Request modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [itemTitle, setItemTitle] = useState("");
  const [category, setCategory] = useState<RequestCategory>("Study Gear");
  const [area, setArea] = useState<KolkataArea>("Jadavpur & JU");
  const [datesNeeded, setDatesNeeded] = useState("");
  const [maxBudget, setMaxBudget] = useState("100");
  const [note, setNote] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setModalOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!selectedMember) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedMember(null);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedMember]);

  const memberProfile = useMemo(() => {
    if (!selectedMember) return null;
    const postedRequests = requests.filter(
      (req) => req.requesterName === selectedMember.name
    );
    const openRequestsCount = postedRequests.filter(
      (req) => req.replies.length === 0
    ).length;
    const postedOffers: Array<{ requestTitle: string; offeredRate: number }> = [];
    for (const req of requests) {
      for (const reply of req.replies) {
        if (reply.authorName === selectedMember.name) {
          postedOffers.push({
            requestTitle: req.title,
            offeredRate: reply.offeredRate,
          });
        }
      }
    }
    return {
      ...selectedMember,
      initials: getInitials(selectedMember.name),
      stats: getMemberTrustStats(
        selectedMember.name,
        postedRequests.length + postedOffers.length
      ),
      postedRequests,
      openRequestsCount,
      postedOffers,
    };
  }, [requests, selectedMember]);

  const stats = useMemo(() => {
    const total = requests.length;
    const open = requests.filter((r) => r.replies.length === 0).length;
    const withOffers = requests.filter((r) => r.replies.length > 0).length;
    const totalOffers = requests.reduce((sum, r) => sum + r.replies.length, 0);
    return { total, open, withOffers, totalOffers };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (statusFilter === "open" && req.replies.length > 0) return false;
      if (statusFilter === "has-offers" && req.replies.length === 0) return false;
      if (areaFilter !== "All Kolkata" && req.area !== areaFilter) return false;
      return true;
    });
  }, [requests, statusFilter, areaFilter]);

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  function handleResetFilters() {
    setStatusFilter("all");
    setAreaFilter("All Kolkata");
  }

  function resetModalForm() {
    setItemTitle("");
    setCategory("Study Gear");
    setArea("Jadavpur & JU");
    setDatesNeeded("");
    setMaxBudget("100");
    setNote("");
    setModalError(null);
  }

  function handleCreateRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setModalError(null);

    const trimmedTitle = itemTitle.trim();
    const trimmedDates = datesNeeded.trim();
    const trimmedNote = note.trim();
    const numericBudget = Number(maxBudget);

    if (!trimmedTitle) {
      setModalError("Please enter the item you need.");
      return;
    }
    if (!trimmedDates) {
      setModalError("Please specify the dates you need it.");
      return;
    }
    if (!Number.isFinite(numericBudget) || numericBudget <= 0) {
      setModalError("Please enter a valid max budget greater than ₹0/day.");
      return;
    }
    if (!trimmedNote) {
      setModalError("Please add a short note describing your requirement.");
      return;
    }

    const user = getCurrentDemoUser();
    const newRequest: ItemRequest = {
      id: `req-${Date.now()}`,
      title: trimmedTitle,
      category,
      area,
      datesNeeded: trimmedDates,
      maxBudget: Math.round(numericBudget),
      note: trimmedNote,
      requesterName: user.name,
      requesterVerified: true,
      createdAt: "Just now",
      replies: [],
    };

    const ok = saveRequests([newRequest, ...requests]);
    if (!ok) {
      setModalError(
        "Unable to save to browser storage. Try clearing old demo entries."
      );
      return;
    }

    setExpandedIds((prev) => ({ ...prev, [newRequest.id]: true }));
    setStatusFilter("all");
    setAreaFilter("All Kolkata");
    resetModalForm();
    setModalOpen(false);
  }

  function handleAddReply(
    requestId: string,
    replyData: Omit<RequestReply, "id" | "createdAt">
  ): string | null {
    const newReply: RequestReply = {
      ...replyData,
      id: `rep-${Date.now()}`,
      createdAt: "Just now",
    };

    const updated = requests.map((req) =>
      req.id === requestId
        ? { ...req, replies: [...req.replies, newReply] }
        : req
    );

    const ok = saveRequests(updated);
    if (!ok) {
      return "Storage quota exceeded. Please try a smaller image file or paste an image URL.";
    }
    setExpandedIds((prev) => ({ ...prev, [requestId]: true }));
    return null;
  }

  const hasFilters = statusFilter !== "all" || areaFilter !== "All Kolkata";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Page Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9963E]">
              Kolkata Community Board
            </p>
            <span className="inline-flex items-center rounded-full border border-[#E2D9CC] bg-[#F0E8DC] px-2.5 py-0.5 text-[10px] font-semibold text-[#1B2A4A]">
              Demo Mode · Saved Locally
            </span>
          </div>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#1B2A4A] sm:text-4xl">
            Item Requests • Needs Board
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#626875] sm:text-base">
            Can&apos;t find what you need on Explore? Post a request and let
            verified Kolkata neighbors offer theirs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetModalForm();
            setModalOpen(true);
          }}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B2A4A] px-5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#121D35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Post a Request
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-[#E2D9CC] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[#626875]">
            Status
          </span>
          {(
            [
              { key: "all", label: "All", count: stats.total },
              { key: "open", label: "Open", count: stats.open },
              { key: "has-offers", label: "Has Offers", count: stats.withOffers },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A] ${
                  active
                    ? "bg-[#1B2A4A] text-[#FAF6F0]"
                    : "border border-[#E2D9CC] bg-[#FAF6F0] text-[#1B2A4A] hover:bg-[#F0E8DC]"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active
                      ? "bg-[#FAF6F0]/20 text-[#FAF6F0]"
                      : "bg-[#F0E8DC] text-[#1B2A4A]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Kolkata Area Filter */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <MapPin
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#C9963E]"
              aria-hidden="true"
            />
            <label htmlFor="requests-area-filter" className="sr-only">
              Filter by Kolkata Area
            </label>
            <select
              id="requests-area-filter"
              value={areaFilter}
              onChange={(e) =>
                setAreaFilter(e.target.value as "All Kolkata" | KolkataArea)
              }
              className="h-9 cursor-pointer appearance-none rounded-xl border border-[#E2D9CC] bg-[#FAF6F0] pl-8 pr-8 text-xs font-semibold text-[#1B2A4A] focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
            >
              <option value="All Kolkata">All Kolkata</option>
              {KOLKATA_AREAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1B2A4A] transition-colors hover:bg-[#F0E8DC]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Results Feed */}
      <div className="mt-6 space-y-4">
        {filteredRequests.length > 0 ? (
          filteredRequests.map((req) => {
            const isExpanded = Boolean(expandedIds[req.id]);
            const hasOffers = req.replies.length > 0;

            return (
              <article
                key={req.id}
                className="overflow-hidden rounded-2xl border border-[#E2D9CC] bg-white transition-all duration-200 hover:border-[#1B2A4A]/30 hover:shadow-lg"
              >
                <div className="p-5 sm:p-6">
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E2D9CC] bg-[#F0E8DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B2A4A]">
                        <Tag className="h-3 w-3 text-[#C9963E]" aria-hidden="true" />
                        {req.category}
                      </span>

                      {hasOffers ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#2A7B5F]/25 bg-[#2A7B5F]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2A7B5F]">
                          <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                          Has Offers ({req.replies.length})
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-[#C9963E]/35 bg-[#C9963E]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B2A4A]">
                          Open Request
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#E2D9CC] bg-[#FAF6F0] px-3 py-1.5 text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#626875]">
                        Max Budget
                      </p>
                      <p className="text-base font-bold text-[#1B2A4A] tabular-nums">
                        ₹{formatINR(req.maxBudget)}
                        <span className="ml-0.5 text-xs font-medium text-[#626875]">
                          /day
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Title & Note */}
                  <h2 className="mt-3 text-xl font-bold text-[#1B2A4A]">
                    {req.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#626875]">
                    {req.note}
                  </p>

                  {/* Meta Row */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E2D9CC]/80 pt-3.5 text-xs text-[#626875]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1B2A4A]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1B2A4A] text-[10px] font-bold text-[#FAF6F0]">
                        {getInitials(req.requesterName)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedMember({
                            name: req.requesterName,
                            area: req.area,
                            verified: req.requesterVerified,
                          })
                        }
                        className="cursor-pointer text-left transition-colors hover:text-[#1B2A4A] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
                      >
                        {req.requesterName}
                      </button>
                      {req.requesterVerified && (
                        <BadgeCheck
                          className="h-3.5 w-3.5 text-[#2A7B5F]"
                          aria-label="Verified student"
                        />
                      )}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <MapPin
                        className="h-3.5 w-3.5 text-[#C9963E]"
                        aria-hidden="true"
                      />
                      {req.area}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <Calendar
                        className="h-3.5 w-3.5 text-[#C9963E]"
                        aria-hidden="true"
                      />
                      {req.datesNeeded}
                    </span>

                    <span className="text-[11px] text-[#626875] sm:ml-auto">
                      Posted {req.createdAt}
                    </span>
                  </div>

                  {/* Toggle Reply Button */}
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExpanded(req.id)}
                      aria-expanded={isExpanded}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A] ${
                        isExpanded
                          ? "border border-[#1B2A4A] bg-[#1B2A4A] text-[#FAF6F0]"
                          : "border border-[#E2D9CC] bg-[#F0E8DC] text-[#1B2A4A] hover:bg-[#E2D9CC]"
                      }`}
                    >
                      <MessageSquarePlus
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      I Have This • Reply
                      {req.replies.length > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                            isExpanded
                              ? "bg-[#FAF6F0]/20 text-[#FAF6F0]"
                              : "bg-white text-[#1B2A4A]"
                          }`}
                        >
                          {req.replies.length}
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expandable Replies & Composer */}
                {isExpanded && (
                  <div className="border-t border-[#E2D9CC] bg-[#F0E8DC]/45 px-5 py-5 sm:px-6">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#1B2A4A]">
                        Neighbor Offers ({req.replies.length})
                      </h3>
                    </div>

                    {req.replies.length > 0 ? (
                      <div className="mt-3 space-y-3">
                        {req.replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="rounded-xl border border-[#E2D9CC] bg-white p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1B2A4A] text-xs font-bold text-[#FAF6F0]">
                                  {getInitials(reply.authorName)}
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedMember({
                                          name: reply.authorName,
                                          area: reply.authorArea,
                                          verified: reply.verified,
                                        })
                                      }
                                      className="cursor-pointer text-left text-sm font-semibold text-[#1B2A4A] transition-colors hover:text-[#1B2A4A] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
                                    >
                                      {reply.authorName}
                                    </button>
                                    {reply.verified && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full border border-[#2A7B5F]/25 bg-[#2A7B5F]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2A7B5F]">
                                        <BadgeCheck
                                          className="h-3 w-3"
                                          aria-hidden="true"
                                        />
                                        Verified
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-[#626875]">
                                    {reply.authorArea} • {reply.createdAt}
                                  </p>
                                </div>
                              </div>

                              <span className="inline-flex items-center rounded-lg border border-[#2A7B5F]/25 bg-[#2A7B5F]/10 px-2.5 py-1 text-xs font-bold text-[#2A7B5F] tabular-nums">
                                Offered ₹{formatINR(reply.offeredRate)}/day
                              </span>
                            </div>

                            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
                              <p className="flex-1 text-sm leading-relaxed text-[#1E2430]">
                                {reply.message}
                              </p>
                              {reply.photoUrl && (
                                <div className="group h-28 w-40 shrink-0 overflow-hidden rounded-xl border border-[#E2D9CC] bg-[#F0E8DC]">
                                  <SafeImage
                                    src={reply.photoUrl}
                                    alt={`Item offered by ${reply.authorName}`}
                                    category={req.category}
                                    title={req.title}
                                    className="transition-transform duration-300 group-hover:scale-105"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 rounded-xl border border-dashed border-[#E2D9CC] bg-white/70 px-4 py-4 text-xs text-[#626875]">
                        No offers yet — be the first verified neighbor to help!
                      </p>
                    )}

                    <ReplyComposer request={req} onSubmitReply={handleAddReply} />
                  </div>
                )}
              </article>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E2D9CC] bg-[#F0E8DC]/60 px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2D9CC] bg-white text-[#1B2A4A]">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#1B2A4A]">
              No matching requests found
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-[#626875]">
              Try switching status to All or selecting All Kolkata to view every
              open need.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#121D35]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Show All Requests
            </button>
          </div>
        )}
      </div>

      {/* Post a Request Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2A4A]/55 p-4 backdrop-blur-[2px]"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-request-modal-title"
        >
          <div
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E2D9CC] bg-[#F0E8DC]/70 px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9963E]">
                  Needs Board
                </p>
                <h2
                  id="post-request-modal-title"
                  className="mt-0.5 text-xl font-bold text-[#1B2A4A]"
                >
                  Post a Request
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close post request form"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E2D9CC] bg-white text-[#1B2A4A] transition-colors hover:bg-[#F0E8DC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleCreateRequest}
              className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
            >
              <div>
                <label
                  htmlFor="req-item-title"
                  className="mb-1 block text-xs font-semibold text-[#1B2A4A]"
                >
                  Item Needed
                </label>
                <input
                  id="req-item-title"
                  type="text"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  placeholder="e.g., LED Study Lamp for exams"
                  className="h-10 w-full rounded-xl border border-[#E2D9CC] bg-white px-3 text-sm text-[#1E2430] placeholder:text-[#626875] focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="req-category"
                    className="mb-1 block text-xs font-semibold text-[#1B2A4A]"
                  >
                    Category
                  </label>
                  <select
                    id="req-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as RequestCategory)
                    }
                    className="h-10 w-full rounded-xl border border-[#E2D9CC] bg-white px-3 text-sm text-[#1E2430] focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
                  >
                    {REQUEST_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="req-area"
                    className="mb-1 block text-xs font-semibold text-[#1B2A4A]"
                  >
                    Kolkata Area
                  </label>
                  <select
                    id="req-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value as KolkataArea)}
                    className="h-10 w-full rounded-xl border border-[#E2D9CC] bg-white px-3 text-sm text-[#1E2430] focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
                  >
                    {KOLKATA_AREAS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="req-dates"
                    className="mb-1 block text-xs font-semibold text-[#1B2A4A]"
                  >
                    Dates Needed
                  </label>
                  <input
                    id="req-dates"
                    type="text"
                    value={datesNeeded}
                    onChange={(e) => setDatesNeeded(e.target.value)}
                    placeholder="e.g., 26 Dec – 30 Dec"
                    className="h-10 w-full rounded-xl border border-[#E2D9CC] bg-white px-3 text-sm text-[#1E2430] placeholder:text-[#626875] focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="req-budget"
                    className="mb-1 block text-xs font-semibold text-[#1B2A4A]"
                  >
                    Max Budget (₹/day)
                  </label>
                  <input
                    id="req-budget"
                    type="number"
                    min={1}
                    step={1}
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    placeholder="50"
                    className="h-10 w-full rounded-xl border border-[#E2D9CC] bg-white px-3 text-sm text-[#1E2430] tabular-nums focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="req-note"
                  className="mb-1 block text-xs font-semibold text-[#1B2A4A]"
                >
                  Short Note / Description
                </label>
                <textarea
                  id="req-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share preferred specs, pickup landmark, or how you'll use it..."
                  className="w-full resize-none rounded-xl border border-[#E2D9CC] bg-white px-3 py-2 text-sm text-[#1E2430] placeholder:text-[#626875] focus:border-[#1B2A4A]/50 focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/15"
                />
              </div>

              {modalError && (
                <p className="text-xs font-medium text-red-700">{modalError}</p>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-[#E2D9CC] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-[#E2D9CC] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#F0E8DC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-[#1B2A4A] px-5 py-2 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#121D35]"
                >
                  Post Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Profile Modal */}
      {memberProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2A4A]/55 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedMember(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="requests-member-profile-title"
        >
          <div
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="border-b border-[#E2D9CC] bg-[#F0E8DC]/60 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9963E]">
                  Member Profile
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  aria-label="Close member profile"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E2D9CC] bg-white text-[#1B2A4A] transition-colors hover:bg-[#F0E8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1B2A4A] text-lg font-bold tracking-tight text-[#FAF6F0]">
                  {memberProfile.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="requests-member-profile-title"
                      className="truncate text-xl font-bold text-[#1B2A4A]"
                    >
                      {memberProfile.name}
                    </h2>
                    {memberProfile.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#2A7B5F]/25 bg-[#2A7B5F]/10 px-2.5 py-0.5 text-xs font-semibold text-[#2A7B5F]">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified Student
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#626875]">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-[#C9963E]"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {memberProfile.area || "Kolkata"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Credibility & Trust Stats */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#E2D9CC] bg-white p-3 text-center">
                  <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-[#1B2A4A] tabular-nums">
                    {memberProfile.stats.averageRating}
                    <Star
                      className="h-4 w-4 fill-[#C9963E] text-[#C9963E]"
                      aria-hidden="true"
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#626875]">
                    Rating
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2D9CC] bg-white p-3 text-center">
                  <p className="text-lg font-bold text-[#1B2A4A] tabular-nums">
                    {memberProfile.stats.completedRentals}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#626875]">
                    Completed Rentals
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2D9CC] bg-white p-3 text-center">
                  <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-[#2A7B5F] tabular-nums">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    {memberProfile.stats.onTimeRate}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#626875]">
                    On-Time Return
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2D9CC] bg-white p-3 text-center">
                  <p className="inline-flex items-center justify-center gap-1 text-lg font-bold text-[#1B2A4A] tabular-nums">
                    <Clock
                      className="h-4 w-4 text-[#C9963E]"
                      aria-hidden="true"
                    />
                    {memberProfile.stats.responseTime}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#626875]">
                    Response Time
                  </p>
                </div>
              </div>

              {/* Privacy Note Box */}
              <div className="flex items-start gap-2.5 rounded-xl border border-[#E2D9CC] bg-[#F0E8DC] px-4 py-3 text-xs leading-relaxed text-[#1B2A4A]">
                <Lock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1B2A4A]"
                  aria-hidden="true"
                />
                <p>
                  Phone number is hidden until a booking is approved for safety.
                </p>
              </div>

              {/* Activity Summary on Needs Board */}
              <div className="rounded-xl border border-[#E2D9CC] bg-white p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1B2A4A]">
                  Activity on Needs Board
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  <div className="rounded-lg border border-[#E2D9CC]/80 bg-[#FAF6F0] px-3 py-2.5 text-center">
                    <p className="text-base font-bold text-[#1B2A4A] tabular-nums">
                      {memberProfile.postedRequests.length}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#626875]">
                      Requests Posted
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2D9CC]/80 bg-[#FAF6F0] px-3 py-2.5 text-center">
                    <p className="text-base font-bold text-[#C9963E] tabular-nums">
                      {memberProfile.openRequestsCount}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#626875]">
                      Open Requests
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2D9CC]/80 bg-[#FAF6F0] px-3 py-2.5 text-center">
                    <p className="text-base font-bold text-[#2A7B5F] tabular-nums">
                      {memberProfile.postedOffers.length}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#626875]">
                      Offers Posted
                    </p>
                  </div>
                </div>

                {(memberProfile.postedRequests.length > 0 ||
                  memberProfile.postedOffers.length > 0) && (
                  <div className="mt-3 space-y-1.5 border-t border-[#E2D9CC]/70 pt-3 text-xs text-[#626875]">
                    {memberProfile.postedRequests.map((req) => (
                      <p key={req.id} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium text-[#1B2A4A]">
                          Requested: {req.title}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          Max ₹{formatINR(req.maxBudget)}/day
                        </span>
                      </p>
                    ))}
                    {memberProfile.postedOffers.map((offer, idx) => (
                      <p
                        key={`${offer.requestTitle}-${idx}`}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate font-medium text-[#2A7B5F]">
                          Offered on: {offer.requestTitle}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          ₹{formatINR(offer.offeredRate)}/day
                        </span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end border-t border-[#E2D9CC] bg-[#F0E8DC]/60 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="cursor-pointer rounded-xl border border-[#E2D9CC] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] transition-colors hover:bg-[#F0E8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A]"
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
