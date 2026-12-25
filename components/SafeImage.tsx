"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calculator,
  Camera,
  Gamepad2,
  LampDesk,
  Laptop,
  Music,
  Package,
  Projector,
  Sofa,
  Tent,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface CategoryPlaceholderStyle {
  icon: LucideIcon;
  bgClass: string;
  badgeClass: string;
  iconClass: string;
  accentLabel: string;
}

const DEFAULT_PLACEHOLDER: CategoryPlaceholderStyle = {
  icon: Package,
  bgClass: "from-[#FAF6F0] via-[#F0E8DC] to-[#E9DFCE]",
  badgeClass: "border-[#E2D9CC] bg-[#FAF6F0]/90 text-[#1B2A4A]",
  iconClass: "text-[#1B2A4A]",
  accentLabel: "Student Essential",
};

export function getCategoryPlaceholderStyle(
  category?: string
): CategoryPlaceholderStyle {
  const key = (category ?? "").toLowerCase();

  if (key.includes("camera") || key.includes("photo") || key.includes("optic")) {
    return {
      icon: Camera,
      bgClass: "from-[#FAF6F0] via-[#EDE4D6] to-[#E4D8C5]",
      badgeClass: "border-[#C9963E]/35 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#1B2A4A]",
      accentLabel: "Creator Pick",
    };
  }
  if (key.includes("table") || key.includes("furniture") || key.includes("desk")) {
    return {
      icon: Sofa,
      bgClass: "from-[#FAF6F0] via-[#F0E8DC] to-[#E6DBC8]",
      badgeClass: "border-[#C9963E]/35 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#1B2A4A]",
      accentLabel: "Study Setup",
    };
  }
  if (key.includes("laptop") || key.includes("electronic") || key.includes("tech")) {
    return {
      icon: Laptop,
      bgClass: "from-[#F6F7FA] via-[#ECE9E2] to-[#E2DFD7]",
      badgeClass: "border-[#1B2A4A]/20 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#2E426B]",
      accentLabel: "Tech Ready",
    };
  }
  if (key.includes("calc") || key.includes("academic")) {
    return {
      icon: Calculator,
      bgClass: "from-[#FAF6F0] via-[#EFE7D9] to-[#E5DAC8]",
      badgeClass: "border-[#C9963E]/35 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#1B2A4A]",
      accentLabel: "Exam Essential",
    };
  }
  if (key.includes("study") || key.includes("lamp")) {
    return {
      icon: LampDesk,
      bgClass: "from-[#FAF6F0] via-[#F2E9DA] to-[#E8DCC7]",
      badgeClass: "border-[#C9963E]/35 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#C9963E]",
      accentLabel: "Study Gear",
    };
  }
  if (key.includes("project") || key.includes("audio")) {
    return {
      icon: Projector,
      bgClass: "from-[#FAF6F0] via-[#EAE3D7] to-[#DFD6C7]",
      badgeClass: "border-[#1B2A4A]/20 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#1B2A4A]",
      accentLabel: "Society Favorite",
    };
  }
  if (key.includes("outdoor") || key.includes("camp") || key.includes("travel")) {
    return {
      icon: Tent,
      bgClass: "from-[#F5F8F6] via-[#E5EDE8] to-[#D8E5DE]",
      badgeClass: "border-[#2A7B5F]/30 bg-[#FAF6F0]/95 text-[#2A7B5F]",
      iconClass: "text-[#2A7B5F]",
      accentLabel: "Weekend Ready",
    };
  }
  if (key.includes("music") || key.includes("guitar")) {
    return {
      icon: Music,
      bgClass: "from-[#FAF6F0] via-[#EFE6D6] to-[#E4D7C1]",
      badgeClass: "border-[#C9963E]/35 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#1B2A4A]",
      accentLabel: "Campus Favorite",
    };
  }
  if (key.includes("game")) {
    return {
      icon: Gamepad2,
      bgClass: "from-[#F5F7FA] via-[#EAE7DF] to-[#DFDDD5]",
      badgeClass: "border-[#1B2A4A]/20 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#2E426B]",
      accentLabel: "Hostel Night",
    };
  }
  if (key.includes("tool") || key.includes("access")) {
    return {
      icon: Wrench,
      bgClass: "from-[#FAF6F0] via-[#ECE3D4] to-[#E0D5C2]",
      badgeClass: "border-[#C9963E]/35 bg-[#FAF6F0]/95 text-[#1B2A4A]",
      iconClass: "text-[#1B2A4A]",
      accentLabel: "DIY Ready",
    };
  }

  return DEFAULT_PLACEHOLDER;
}

export interface SafeImageProps {
  src?: string | null;
  alt: string;
  category?: string;
  title?: string;
  className?: string;
  containerClassName?: string;
  eager?: boolean;
  compact?: boolean;
  showFallbackTitle?: boolean;
}

export function SafeImage({
  src,
  alt,
  category,
  title,
  className = "",
  containerClassName = "",
  eager = false,
  compact = false,
  showFallbackTitle = true,
}: SafeImageProps) {
  const cleanSrc = typeof src === "string" ? src.trim() : "";
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const hasValidSrc = cleanSrc.length > 0 && failedSrc !== cleanSrc;
  const isDataOrBlob =
    cleanSrc.startsWith("data:") || cleanSrc.startsWith("blob:");
  const isLoaded = eager || isDataOrBlob || loadedSrc === cleanSrc;

  useEffect(() => {
    const node = imgRef.current;
    if (!node || !hasValidSrc || isLoaded) return;
    if (node.complete) {
      if (node.naturalWidth > 0) {
        queueMicrotask(() => setLoadedSrc(cleanSrc));
      } else {
        queueMicrotask(() => setFailedSrc(cleanSrc));
      }
    }
  }, [cleanSrc, hasValidSrc, isLoaded]);

  const style = getCategoryPlaceholderStyle(category);
  const Icon = style.icon;
  const displayTitle = title ?? alt;

  if (!hasValidSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${style.bgClass} ${compact ? "p-2" : "px-5 py-6"} text-center ${containerClassName}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#C9963E]/12 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -left-6 h-24 w-24 rounded-full bg-[#1B2A4A]/8 blur-2xl"
        />

        <div
          className={`relative flex items-center justify-center rounded-2xl border border-[#E2D9CC] bg-[#FAF6F0]/90 shadow-xs transition-transform duration-300 group-hover:scale-105 ${compact ? "h-9 w-9" : "h-14 w-14"}`}
        >
          <Icon
            className={`${compact ? "h-4 w-4" : "h-7 w-7"} stroke-[1.7] ${style.iconClass}`}
            aria-hidden="true"
          />
          {!compact && (
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#FAF6F0] bg-[#C9963E]"
            />
          )}
        </div>

        {!compact && showFallbackTitle && (
          <div className="relative mt-3 max-w-[85%] space-y-1">
            {category && (
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C9963E]">
                {category}
              </p>
            )}
            <p className="line-clamp-2 font-heading text-xs font-semibold leading-snug text-[#1B2A4A]">
              {displayTitle}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#F0E8DC] ${containerClassName}`}
    >
      {!isLoaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 animate-pulse bg-gradient-to-br ${style.bgClass}`}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={cleanSrc}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding={eager ? "sync" : "async"}
        onLoad={() => setLoadedSrc(cleanSrc)}
        onError={() => setFailedSrc(cleanSrc)}
        className={`h-full w-full object-cover transition-all duration-300 ${isLoaded ? "opacity-100" : "opacity-0"} ${className}`}
      />
    </div>
  );
}
