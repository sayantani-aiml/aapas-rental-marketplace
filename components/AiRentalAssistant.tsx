"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  MapPin,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";

export interface AssistantListingOwner {
  id?: number | string;
  name: string;
  collegeOrArea?: string;
  verified?: boolean;
}

export interface AssistantListing {
  id: number | string;
  title: string;
  description: string;
  category: string;
  dailyRate: number;
  securityDeposit: number;
  area: string;
  isAvailable?: boolean;
  owner?: AssistantListingOwner;
}

export interface AiRentalAssistantProps {
  listings: AssistantListing[];
  onClose?: () => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  matches?: AssistantListing[];
  suggestions?: AssistantListing[];
  showBestValue?: boolean;
  hint?: string;
}

const QUICK_PROMPTS = [
  "I need a table",
  "Camera under ₹1,000/day",
  "Study setup in Jadavpur",
  "Projector for society event",
] as const;

interface CategoryRule {
  label: string;
  friendlySingular: string;
  friendlyPlural: string;
  categoryMatchers: string[];
  aliases: RegExp[];
}

const CATEGORY_RULES: CategoryRule[] = [
  {
    label: "Tables & Furniture",
    friendlySingular: "table",
    friendlyPlural: "tables",
    categoryMatchers: ["table", "furniture", "desk"],
    aliases: [
      /\btables?\b/i,
      /\bdesks?\b/i,
      /\bfurniture\b/i,
      /\bstudy\s+tables?\b/i,
      /\bbed\s+tables?\b/i,
      /\blaptop\s+tables?\b/i,
      /\bhostel\s+desks?\b/i,
    ],
  },
  {
    label: "Cameras",
    friendlySingular: "camera item",
    friendlyPlural: "camera options",
    categoryMatchers: ["camera", "optic", "photo"],
    aliases: [
      /\bcameras?\b/i,
      /\bcam\b/i,
      /\bdslrs?\b/i,
      /\bmirrorless\b/i,
      /\bsony\b/i,
      /\bcanon\b/i,
      /\btripods?\b/i,
      /\bring\s*lights?\b/i,
      /\blens(es)?\b/i,
      /\bphotography\b/i,
    ],
  },
  {
    label: "Laptops",
    friendlySingular: "laptop",
    friendlyPlural: "laptops",
    categoryMatchers: ["laptop", "tech", "electronic"],
    aliases: [
      /\blaptops?\b/i,
      /\bmacbooks?\b/i,
      /\bdell\b/i,
      /\bxps\b/i,
      /\bnotebooks?\b/i,
      /\bcomputers?\b/i,
    ],
  },
  {
    label: "Calculators",
    friendlySingular: "calculator",
    friendlyPlural: "calculators",
    categoryMatchers: ["calc", "academic"],
    aliases: [
      /\bcalculators?\b/i,
      /\bcalcs?\b/i,
      /\bcasio\b/i,
      /\bti[\s-]?84\b/i,
      /\btexas\s+instruments\b/i,
      /\bscientific\b/i,
      /\bgraphing\b/i,
    ],
  },
  {
    label: "Projectors",
    friendlySingular: "projector",
    friendlyPlural: "projectors",
    categoryMatchers: ["project"],
    aliases: [/\bprojectors?\b/i, /\bepson\b/i, /\bscreening\b/i],
  },
  {
    label: "Travel & Camping",
    friendlySingular: "camping & travel item",
    friendlyPlural: "camping & travel items",
    categoryMatchers: ["camp", "travel", "outdoor"],
    aliases: [
      /\btents?\b/i,
      /\bcamping\b/i,
      /\bcamp\b/i,
      /\btrek(king)?\b/i,
      /\bbackpacks?\b/i,
      /\brucksacks?\b/i,
      /\bbags?\b/i,
      /\bquechua\b/i,
      /\btravel\b/i,
      /\boutdoor\b/i,
    ],
  },
  {
    label: "Power Tools",
    friendlySingular: "power tool kit",
    friendlyPlural: "power tools & kits",
    categoryMatchers: ["tool"],
    aliases: [
      /\bdrills?\b/i,
      /\bpower\s+tools?\b/i,
      /\btools?\b/i,
      /\btoolkits?\b/i,
      /\bbosch\b/i,
      /\bsolder(ing)?\b/i,
      /\bhot\s+glue\b/i,
      /\bglue\s+gun\b/i,
    ],
  },
  {
    label: "Audio",
    friendlySingular: "audio item",
    friendlyPlural: "audio options",
    categoryMatchers: ["audio", "music"],
    aliases: [
      /\bmics?\b/i,
      /\bmicrophones?\b/i,
      /\bblue\s+yeti\b/i,
      /\bspeakers?\b/i,
      /\bjbl\b/i,
      /\bpartybox\b/i,
      /\baudio\b/i,
      /\bpodcasts?\b/i,
      /\bsound\b/i,
    ],
  },
];

interface AreaRule {
  label: string;
  matchers: string[];
  aliases: RegExp[];
}

const AREA_RULES: AreaRule[] = [
  {
    label: "Salt Lake / Sector V",
    matchers: ["salt lake", "sector v"],
    aliases: [
      /\bsalt\s*lake\b/i,
      /\bsector\s*(v|5)\b/i,
      /\bsec\s*(v|5)\b/i,
      /\btechno\s*main\b/i,
    ],
  },
  {
    label: "Jadavpur & JU",
    matchers: ["jadavpur", "ju"],
    aliases: [/\bjadavpur\b/i, /\bju\b/i],
  },
  {
    label: "College Street",
    matchers: ["college street"],
    aliases: [/\bcollege\s*(st|street)\b/i, /\bpresidency\b/i, /\bboi\s*para\b/i],
  },
  {
    label: "Gariahat",
    matchers: ["gariahat", "south kolkata"],
    aliases: [/\bgariahat\b/i, /\bballygunge\b/i],
  },
  {
    label: "New Town",
    matchers: ["new town", "newtown", "rajarhat"],
    aliases: [/\bnew\s*town\b/i, /\brajarhat\b/i],
  },
  {
    label: "Howrah / Shibpur",
    matchers: ["howrah", "shibpur", "iiest"],
    aliases: [/\bhowrah\b/i, /\bshibpur\b/i, /\biiest\b/i],
  },
];

const STOP_WORDS = new Set([
  "i",
  "im",
  "need",
  "want",
  "looking",
  "search",
  "find",
  "show",
  "me",
  "my",
  "a",
  "an",
  "the",
  "for",
  "in",
  "at",
  "near",
  "around",
  "from",
  "with",
  "on",
  "to",
  "of",
  "is",
  "are",
  "get",
  "rent",
  "rental",
  "rentals",
  "borrow",
  "available",
  "nearby",
  "kolkata",
  "please",
  "can",
  "you",
  "some",
  "any",
  "under",
  "below",
  "less",
  "than",
  "within",
  "upto",
  "max",
  "maximum",
  "budget",
  "cheap",
  "cheapest",
  "affordable",
  "lowest",
  "price",
  "rate",
  "cost",
  "day",
  "per",
  "daily",
  "rs",
  "inr",
  "rupees",
  "event",
  "society",
  "college",
  "setup",
  "kit",
  "gear",
  "item",
  "items",
  "best",
  "good",
  "value",
]);

interface ParsedQuery {
  categories: CategoryRule[];
  areas: AreaRule[];
  maxPrice: number | null;
  preferCheap: boolean;
  isStudySetup: boolean;
  keywords: string[];
}

function parseRentalQuery(raw: string): ParsedQuery {
  const normalized = raw.trim();
  const categories = CATEGORY_RULES.filter((rule) =>
    rule.aliases.some((re) => re.test(normalized))
  );
  const areas = AREA_RULES.filter((rule) =>
    rule.aliases.some((re) => re.test(normalized))
  );

  let maxPrice: number | null = null;
  const pricePatterns = [
    /(?:under|below|less\s+than|within|up\s*to|upto|max(?:imum)?|budget|<=?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/i,
    /(?:₹|rs\.?|inr)\s*([\d,]+)\s*(?:\/\s*day|per\s*day|daily|max|or\s+less)?/i,
  ];
  for (const pattern of pricePatterns) {
    const match = normalized.match(pattern);
    if (match?.[1]) {
      const parsed = Number(match[1].replace(/,/g, ""));
      if (Number.isFinite(parsed) && parsed > 0) {
        maxPrice = parsed;
        break;
      }
    }
  }

  const preferCheap = /\b(cheap|cheapest|affordable|budget|lowest)\b/i.test(
    normalized
  );
  const isStudySetup =
    /\bstudy\s*(setup|kit|essentials?|bundle|room|pack)?\b/i.test(normalized) ||
    /\bexam\s*(setup|kit|prep)\b/i.test(normalized) ||
    /\bhostel\s*(setup|essentials?)\b/i.test(normalized);

  // Build residual keyword tokens (strip area phrases, price expressions, stopwords)
  let cleaned = normalized.toLowerCase();
  cleaned = cleaned.replace(
    /(?:under|below|less\s+than|within|up\s*to|upto|max(?:imum)?|budget)\s*(?:₹|rs\.?|inr)?\s*[\d,]+/gi,
    " "
  );
  cleaned = cleaned.replace(/₹\s*[\d,]+/g, " ");
  for (const area of areas) {
    for (const re of area.aliases) {
      cleaned = cleaned.replace(new RegExp(re.source, "gi"), " ");
    }
  }

  const keywords = cleaned
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(
      (token) =>
        token.length >= 2 && !STOP_WORDS.has(token) && !/^\d+$/.test(token)
    );

  return {
    categories,
    areas,
    maxPrice,
    preferCheap,
    isStudySetup,
    keywords,
  };
}

function listingMatchesArea(listing: AssistantListing, areas: AreaRule[]): boolean {
  if (areas.length === 0) return true;
  const areaText = `${listing.area} ${listing.owner?.collegeOrArea ?? ""}`.toLowerCase();
  return areas.some((rule) =>
    rule.matchers.some((m) => areaText.includes(m))
  );
}

function listingMatchesCategories(
  listing: AssistantListing,
  categories: CategoryRule[]
): boolean {
  if (categories.length === 0) return false;
  const catText = listing.category.toLowerCase();
  const bodyText = `${listing.title} ${listing.description}`.toLowerCase();
  return categories.some(
    (rule) =>
      rule.categoryMatchers.some((m) => catText.includes(m)) ||
      rule.aliases.some((re) => re.test(bodyText))
  );
}

function listingMatchesStudySetup(listing: AssistantListing): boolean {
  const cat = listing.category.toLowerCase();
  const text = `${listing.title} ${listing.description}`.toLowerCase();
  return (
    cat.includes("table") ||
    cat.includes("furniture") ||
    cat.includes("laptop") ||
    cat.includes("calc") ||
    /\b(study|hostel|exam|desk|pg room|thesis)\b/i.test(text)
  );
}

function listingMatchesKeywords(
  listing: AssistantListing,
  keywords: string[]
): boolean {
  if (keywords.length === 0) return false;
  const haystack =
    `${listing.title} ${listing.description} ${listing.category} ${listing.area} ${listing.owner?.name ?? ""}`.toLowerCase();
  return keywords.some((kw) => haystack.includes(kw));
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildAssistantReply(
  query: string,
  allListings: AssistantListing[]
): Omit<ChatMessage, "id" | "role"> {
  const available = allListings.filter((item) => item.isAvailable !== false);
  const parsed = parseRentalQuery(query);
  const sortByPrice = (items: AssistantListing[]) =>
    [...items].sort((a, b) => a.dailyRate - b.dailyRate);

  const hasIntent =
    parsed.categories.length > 0 ||
    parsed.areas.length > 0 ||
    parsed.maxPrice !== null ||
    parsed.isStudySetup ||
    parsed.preferCheap ||
    parsed.keywords.length > 0;

  if (!hasIntent) {
    const picks = sortByPrice(available).slice(0, 3);
    return {
      text: "Try telling me what you need, a Kolkata neighborhood, or a daily budget! In the meantime, here are the most affordable essentials ready to borrow:",
      suggestions: picks,
      showBestValue: picks.length > 0,
      hint: 'Try: "I need a table" or "Camera under ₹1,000/day"',
    };
  }

  const areaPool =
    parsed.areas.length > 0
      ? available.filter((item) => listingMatchesArea(item, parsed.areas))
      : available;

  let candidates: AssistantListing[] = [];

  if (parsed.categories.length > 0) {
    candidates = areaPool.filter((item) =>
      listingMatchesCategories(item, parsed.categories)
    );
    // For "study setup" combined with a specific category (e.g., "table"), keep study setup matches too
    if (parsed.isStudySetup) {
      const studyExtras = areaPool.filter(listingMatchesStudySetup);
      const seen = new Set(candidates.map((c) => c.id));
      for (const extra of studyExtras) {
        if (!seen.has(extra.id)) {
          candidates.push(extra);
          seen.add(extra.id);
        }
      }
    }
  } else if (parsed.isStudySetup) {
    candidates = areaPool.filter(listingMatchesStudySetup);
  } else if (parsed.keywords.length > 0) {
    candidates = areaPool.filter((item) =>
      listingMatchesKeywords(item, parsed.keywords)
    );
  } else if (parsed.areas.length > 0 || parsed.maxPrice !== null || parsed.preferCheap) {
    candidates = [...areaPool];
  }

  const beforePrice = sortByPrice(candidates);
  const priceFiltered =
    parsed.maxPrice !== null
      ? beforePrice.filter((item) => item.dailyRate <= parsed.maxPrice!)
      : beforePrice;

  if (priceFiltered.length > 0) {
    const shown = priceFiltered.slice(0, 6);
    const areaPhrase =
      parsed.areas.length > 0
        ? ` in ${parsed.areas.map((a) => a.label).join(" / ")}`
        : " nearby";
    const pricePhrase =
      parsed.maxPrice !== null
        ? ` under ₹${formatINR(parsed.maxPrice)}/day`
        : "";

    const count = priceFiltered.length;
    let itemPhrase = count === 1 ? "rental" : "rentals";
    if (parsed.isStudySetup && parsed.categories.length <= 1) {
      itemPhrase = count === 1 ? "study setup item" : "study setup items";
    } else if (parsed.categories.length === 1) {
      itemPhrase =
        count === 1
          ? parsed.categories[0].friendlySingular
          : parsed.categories[0].friendlyPlural;
    } else if (parsed.categories.length > 1) {
      itemPhrase = parsed.categories.map((c) => c.friendlyPlural).join(" & ");
    } else if (parsed.preferCheap && parsed.keywords.length === 0) {
      itemPhrase =
        count === 1 ? "budget-friendly rental" : "budget-friendly rentals";
    }

    const intro =
      count > 1
        ? ` Here's who has them listed and their rates (lowest first):`
        : ` Here's the match available right now:`;

    return {
      text: `I found ${count} ${itemPhrase}${pricePhrase}${areaPhrase}!${intro}`,
      matches: shown,
      showBestValue: true,
    };
  }

  // Graceful no-match fallbacks
  if (parsed.maxPrice !== null && beforePrice.length > 0) {
    const closest = beforePrice.slice(0, 3);
    return {
      text: `I couldn't find an exact match under ₹${formatINR(parsed.maxPrice)}/day, so here are the lowest-priced similar options starting at ₹${formatINR(closest[0].dailyRate)}/day:`,
      suggestions: closest,
      showBestValue: true,
      hint: "Try raising your daily budget slightly or checking another area.",
    };
  }

  if (parsed.areas.length > 0 && parsed.categories.length > 0) {
    const otherAreas = sortByPrice(
      available.filter((item) => listingMatchesCategories(item, parsed.categories))
    ).slice(0, 3);
    if (otherAreas.length > 0) {
      return {
        text: `No ${parsed.categories[0].friendlyPlural} are listed in ${parsed.areas[0].label} right now, but here's what's available in nearby Kolkata neighborhoods:`,
        suggestions: otherAreas,
        showBestValue: true,
        hint: "Most Kolkata owners are happy to coordinate a quick campus handover.",
      };
    }
  }

  if (areaPool.length > 0 && parsed.areas.length > 0) {
    const nearby = sortByPrice(areaPool).slice(0, 3);
    return {
      text: `I couldn't find an exact match for "${query.trim()}" in ${parsed.areas[0].label}. Here are popular rentals available in that area instead:`,
      suggestions: nearby,
      showBestValue: true,
      hint: "Try a broader keyword like table, camera, laptop, projector, or drill.",
    };
  }

  const popularFallback = sortByPrice(available).slice(0, 3);
  return {
    text: `I couldn't find an exact match for "${query.trim()}" right now. Try a broader keyword like table, camera, mic, tent, or drill — here are a few affordable picks nearby:`,
    suggestions: popularFallback,
    showBestValue: popularFallback.length > 0,
    hint: "Example: \"Camera under ₹1,000/day\" or \"Study setup in Jadavpur\"",
  };
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "msg-welcome",
  role: "assistant",
  text: "Hi! I'm your local Kolkata rental finder. Tell me what you need, your area, or your daily budget — I'll compare options and highlight the best value.",
};

export function AiRentalAssistant({
  listings,
  onClose,
}: AiRentalAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const nextIdRef = useRef(1);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isThinking]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function submitQuery(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || isThinking) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const userMsg: ChatMessage = {
      id: `msg-user-${nextIdRef.current++}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);

    timerRef.current = setTimeout(() => {
      const reply = buildAssistantReply(trimmed, listings);
      const assistantMsg: ChatMessage = {
        id: `msg-ai-${nextIdRef.current++}`,
        role: "assistant",
        ...reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsThinking(false);
      timerRef.current = null;
    }, 400);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitQuery(input);
  }

  function handleReset() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsThinking(false);
    setInput("");
    setMessages([WELCOME_MESSAGE]);
  }

  return (
    <section
      aria-label="Ask AAPAS AI Smart Local Finder"
      className="overflow-hidden rounded-2xl border border-border bg-cream shadow-[0_12px_32px_-16px_rgba(27,42,74,0.18)]"
    >
      {/* Compact Navy Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-navy px-4 py-3 text-surface sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-gold">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold tracking-tight text-surface">
              Ask AAPAS AI <span className="text-gold">•</span> Smart Local Finder
            </h2>
            <p className="text-[11px] text-cream/75">
              Compares {listings.length} live Kolkata listings instantly (Demo Mode)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream/25 bg-surface/10 px-3 py-1.5 text-xs font-semibold text-cream transition-colors hover:bg-surface/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Chat
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-medium text-cream/80 transition-colors hover:bg-surface/10 hover:text-surface"
            >
              Hide
            </button>
          )}
        </div>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-beige/60 px-4 py-2.5 sm:px-5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Try asking:
        </span>
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isThinking}
            onClick={() => submitQuery(prompt)}
            className="cursor-pointer rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-navy transition-colors hover:border-gold hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages Area */}
      <div
        ref={scrollContainerRef}
        className="max-h-[420px] space-y-4 overflow-y-auto bg-cream px-4 py-4 sm:px-5"
      >
        {messages.map((message) => {
          const isUser = message.role === "user";
          const cards = message.matches ?? message.suggestions ?? [];
          const isSuggestionBlock = !message.matches && (message.suggestions?.length ?? 0) > 0;

          return (
            <div
              key={message.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={
                  isUser
                    ? "max-w-[85%] rounded-2xl rounded-br-sm border border-border bg-beige px-4 py-2.5 text-sm font-medium text-navy sm:max-w-[70%]"
                    : "w-full max-w-full rounded-2xl rounded-bl-sm border border-border bg-surface px-4 py-3 text-sm text-text sm:max-w-[92%]"
                }
              >
                {!isUser && (
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    AAPAS AI
                  </div>
                )}

                <p className="leading-relaxed">{message.text}</p>

                {cards.length > 0 && (
                  <div className="mt-3">
                    {isSuggestionBlock && (
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                        Suggested Alternatives
                      </p>
                    )}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {cards.map((item, idx) => {
                        const isBestValue = Boolean(message.showBestValue) && idx === 0;
                        const isVerified = item.owner?.verified ?? true;
                        return (
                          <div
                            key={`${message.id}-${item.id}`}
                            className={`flex flex-col rounded-xl border bg-cream/60 p-3 transition-colors hover:border-navy/35 ${
                              isBestValue ? "border-gold/70 ring-1 ring-gold/25" : "border-border"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="line-clamp-2 text-xs font-bold leading-snug text-navy sm:text-sm">
                                {item.title}
                              </h3>
                              {isBestValue && (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-navy">
                                  <Award className="h-3 w-3" aria-hidden="true" />
                                  Best Value
                                </span>
                              )}
                            </div>

                            <div className="mt-1.5 flex items-center gap-1 text-[11px] text-text-muted">
                              <MapPin
                                className="h-3 w-3 shrink-0 text-gold"
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.area}</span>
                            </div>

                            <div className="mt-1 flex items-center gap-1 text-[11px] text-text">
                              <span className="truncate font-medium">
                                {item.owner?.name ?? "AAPAS Member"}
                              </span>
                              {isVerified && (
                                <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-verified">
                                  <BadgeCheck
                                    className="h-3.5 w-3.5"
                                    aria-label="Verified owner"
                                  />
                                  Verified
                                </span>
                              )}
                            </div>

                            <div className="mt-auto pt-2.5">
                              <div className="flex items-baseline justify-between gap-1 border-t border-border/80 pt-2">
                                <span className="text-sm font-bold text-navy tabular-nums">
                                  ₹{formatINR(item.dailyRate)}
                                  <span className="text-[11px] font-medium text-text-muted">
                                    /day
                                  </span>
                                </span>
                                <span className="text-[10px] text-text-muted tabular-nums">
                                  ₹{formatINR(item.securityDeposit)} deposit
                                </span>
                              </div>

                              <Link
                                href={`/listing/${item.id}`}
                                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                              >
                                View &amp; Rent
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {message.hint && (
                  <p className="mt-2.5 text-[11px] text-text-muted">{message.hint}</p>
                )}
              </div>
            </div>
          );
        })}

        {isThinking && (
          <div className="flex justify-start" aria-live="polite">
            <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-border bg-surface px-4 py-2.5 text-xs font-medium text-navy">
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold" />
              </span>
              Searching Kolkata rentals...
            </div>
          </div>
        )}
      </div>

      {/* Prompt Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border bg-surface p-3 sm:px-4"
      >
        <label htmlFor="aapas-ai-input" className="sr-only">
          Ask AAPAS AI what you want to rent
        </label>
        <input
          id="aapas-ai-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Ask naturally — e.g. "DSLR under ₹1,000 in Gariahat" or "folding table"'
          className="h-10 flex-1 rounded-xl border border-border bg-cream/70 px-3.5 text-sm text-text placeholder:text-text-muted focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
        />
        <button
          type="submit"
          disabled={!input.trim() || isThinking}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-navy px-4 text-xs font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </form>
    </section>
  );
}
