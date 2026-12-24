"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Image as ImageIcon,
  Link2,
  MapPin,
  Upload,
  X,
} from "lucide-react";
import {
  KOLKATA_AREAS,
  LISTING_CATEGORIES,
  type KolkataArea,
  type Listing,
  type ListingCategory,
} from "@/lib/mock-data";

type ConditionTag = Listing["condition"];
type ImageMode = "url" | "upload";

const CONDITION_OPTIONS: Array<{ value: ConditionTag; hint: string }> = [
  { value: "Like New", hint: "Minimal use, no visible wear" },
  { value: "Excellent", hint: "Very clean, works flawlessly" },
  { value: "Good", hint: "Normal wear, fully functional" },
];

interface SubmittedListing {
  title: string;
  category: ListingCategory;
  area: KolkataArea;
  dailyPrice: number;
  deposit: number;
  condition: ConditionTag;
  description: string;
  previewImageUrl: string;
}

type FormErrors = Partial<
  Record<"title" | "dailyPrice" | "deposit" | "description" | "image", string>
>;

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function ListItemForm() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ListingCategory>(LISTING_CATEGORIES[0]);
  const [area, setArea] = useState<KolkataArea>(KOLKATA_AREAS[0]);
  const [dailyPrice, setDailyPrice] = useState("");
  const [deposit, setDeposit] = useState("");
  const [condition, setCondition] = useState<ConditionTag>("Excellent");
  const [description, setDescription] = useState("");

  const [imageMode, setImageMode] = useState<ImageMode>("url");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState<SubmittedListing | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  const trimmedUrl = imageUrlInput.trim();
  const previewImageUrl =
    imageMode === "upload" ? (uploadedPreviewUrl ?? "") : trimmedUrl;
  const imageHasError = Boolean(
    previewImageUrl && failedImageUrl === previewImageUrl
  );

  function clearError(field: keyof FormErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        image: "Please upload a valid image file (JPG, PNG, or WebP).",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: "Image file must be 5 MB or smaller.",
      }));
      return;
    }

    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setUploadedPreviewUrl(objectUrl);
    setUploadedFileName(file.name);
    setFailedImageUrl(null);
    clearError("image");
  }

  function handleClearImage() {
    if (imageMode === "upload") {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
      setUploadedPreviewUrl(null);
      setUploadedFileName(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } else {
      setImageUrlInput("");
    }
    setFailedImageUrl(null);
    clearError("image");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const parsedRate = Number(dailyPrice);
    const parsedDeposit = Number(deposit);

    if (trimmedTitle.length < 3) {
      nextErrors.title = "Enter a clear item title (at least 3 characters).";
    }

    if (!dailyPrice || Number.isNaN(parsedRate) || parsedRate <= 0) {
      nextErrors.dailyPrice = "Daily rate must be greater than ₹0.";
    }

    if (deposit === "" || Number.isNaN(parsedDeposit) || parsedDeposit < 0) {
      nextErrors.deposit = "Enter a valid refundable deposit (₹0 or more).";
    }

    if (trimmedDesc.length < 15) {
      nextErrors.description =
        "Add a brief description (at least 15 characters) including condition or accessories.";
    }

    if (imageMode === "url" && trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      nextErrors.image = "Please enter a valid http:// or https:// image URL.";
    }

    if (imageHasError) {
      nextErrors.image =
        "That image could not be loaded. Check the URL or upload another photo.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted({
      title: trimmedTitle,
      category,
      area,
      dailyPrice: Math.round(parsedRate),
      deposit: Math.round(parsedDeposit),
      condition,
      description: trimmedDesc,
      previewImageUrl: imageHasError ? "" : previewImageUrl,
    });
  }

  function handleReset() {
    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    setTitle("");
    setCategory(LISTING_CATEGORIES[0]);
    setArea(KOLKATA_AREAS[0]);
    setDailyPrice("");
    setDeposit("");
    setCondition("Excellent");
    setDescription("");
    setImageMode("url");
    setImageUrlInput("");
    setUploadedPreviewUrl(null);
    setUploadedFileName(null);
    setFailedImageUrl(null);
    setErrors({});
    setSubmitted(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-2xl rounded-2xl border border-verified/30 bg-surface p-6 sm:p-8 shadow-[0_12px_32px_-16px_rgba(27,42,74,0.14)]"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-verified/12 text-verified">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-verified">
              Draft Created
            </p>
            <h2 className="mt-0.5 text-2xl font-bold text-navy">
              Your listing is ready to publish!
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              This preview captures all listing details and matches the backend{" "}
              <code className="rounded bg-beige px-1.5 py-0.5 text-xs text-navy">
                POST /api/listings
              </code>{" "}
              payload.
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-cream/60 sm:flex">
          <div className="relative aspect-[4/3] w-full shrink-0 bg-beige sm:w-52">
            {submitted.previewImageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={submitted.previewImageUrl}
                alt={submitted.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-text-muted">
                <ImageIcon className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-medium">No photo added</span>
              </div>
            )}
            <span className="absolute bottom-2.5 right-2.5 rounded-md bg-navy/85 px-2 py-0.5 text-[11px] font-medium text-surface">
              {submitted.condition}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span className="rounded-full bg-beige px-2.5 py-0.5 font-semibold text-navy">
                {submitted.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                {submitted.area}
              </span>
            </div>

            <h3 className="mt-2 text-lg font-bold text-navy">
              {submitted.title}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-muted">
              {submitted.description}
            </p>

            <div className="mt-auto pt-3 tabular-nums">
              <p className="text-navy">
                <span className="text-xl font-bold">
                  ₹{formatINR(submitted.dailyPrice)}
                </span>
                <span className="ml-1 text-xs font-medium text-text-muted">
                  / day
                </span>
              </p>
              <p className="text-xs text-text-muted">
                ₹{formatINR(submitted.deposit)} refundable deposit
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-xl border border-border bg-cream px-5 py-3 text-sm font-semibold text-navy transition-colors hover:bg-beige"
          >
            List Another Item
          </button>
          <Link
            href="/explore"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover"
          >
            Explore Marketplace
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const parsedDailyPreview = Number(dailyPrice);
  const parsedDepositPreview = Number(deposit);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:col-span-7"
      >
        {/* Title */}
        <div>
          <label
            htmlFor="listing-title"
            className="block text-sm font-semibold text-navy"
          >
            Item Title <span className="text-gold">*</span>
          </label>
          <input
            id="listing-title"
            name="title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              clearError("title");
            }}
            placeholder="e.g., Canon EOS 1500D DSLR with 18–55mm lens"
            aria-invalid={Boolean(errors.title)}
            className="mt-1.5 h-11 w-full rounded-xl border border-border bg-cream/60 px-3.5 text-sm text-text placeholder:text-text-muted focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
            required
          />
          {errors.title && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
              {errors.title}
            </p>
          )}
        </div>

        {/* Category & Kolkata Area */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="listing-category"
              className="block text-sm font-semibold text-navy"
            >
              Category <span className="text-gold">*</span>
            </label>
            <select
              id="listing-category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ListingCategory)}
              className="mt-1.5 h-11 w-full cursor-pointer rounded-xl border border-border bg-cream/60 px-3.5 text-sm text-text focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
            >
              {LISTING_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="listing-area"
              className="block text-sm font-semibold text-navy"
            >
              Kolkata Area <span className="text-gold">*</span>
            </label>
            <select
              id="listing-area"
              name="area"
              value={area}
              onChange={(e) => setArea(e.target.value as KolkataArea)}
              className="mt-1.5 h-11 w-full cursor-pointer rounded-xl border border-border bg-cream/60 px-3.5 text-sm text-text focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
            >
              {KOLKATA_AREAS.map((hub) => (
                <option key={hub} value={hub}>
                  {hub}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Daily Rate & Refundable Deposit */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="listing-rate"
              className="block text-sm font-semibold text-navy"
            >
              Daily Rate (₹ / day) <span className="text-gold">*</span>
            </label>
            <div className="relative mt-1.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-text-muted"
              >
                ₹
              </span>
              <input
                id="listing-rate"
                name="dailyPrice"
                type="number"
                inputMode="numeric"
                min={1}
                step={10}
                value={dailyPrice}
                onChange={(e) => {
                  setDailyPrice(e.target.value);
                  clearError("dailyPrice");
                }}
                placeholder="450"
                aria-invalid={Boolean(errors.dailyPrice)}
                className="h-11 w-full rounded-xl border border-border bg-cream/60 pl-8 pr-3.5 text-sm text-text tabular-nums placeholder:text-text-muted focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
                required
              />
            </div>
            {errors.dailyPrice && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.dailyPrice}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="listing-deposit"
              className="block text-sm font-semibold text-navy"
            >
              Refundable Deposit (₹) <span className="text-gold">*</span>
            </label>
            <div className="relative mt-1.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-text-muted"
              >
                ₹
              </span>
              <input
                id="listing-deposit"
                name="deposit"
                type="number"
                inputMode="numeric"
                min={0}
                step={50}
                value={deposit}
                onChange={(e) => {
                  setDeposit(e.target.value);
                  clearError("deposit");
                }}
                placeholder="2000"
                aria-invalid={Boolean(errors.deposit)}
                className="h-11 w-full rounded-xl border border-border bg-cream/60 pl-8 pr-3.5 text-sm text-text tabular-nums placeholder:text-text-muted focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
                required
              />
            </div>
            {errors.deposit && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.deposit}
              </p>
            )}
          </div>
        </div>

        {/* Condition Tag */}
        <fieldset>
          <legend className="text-sm font-semibold text-navy">
            Condition Tag <span className="text-gold">*</span>
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {CONDITION_OPTIONS.map((option) => {
              const selected = condition === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer flex-col rounded-xl border px-3.5 py-3 transition-colors ${
                    selected
                      ? "border-navy bg-navy text-surface"
                      : "border-border bg-cream/60 text-text hover:bg-beige"
                  }`}
                >
                  <input
                    type="radio"
                    name="condition"
                    value={option.value}
                    checked={selected}
                    onChange={() => setCondition(option.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-semibold">{option.value}</span>
                  <span
                    className={`mt-0.5 text-[11px] leading-snug ${
                      selected ? "text-cream/80" : "text-text-muted"
                    }`}
                  >
                    {option.hint}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Description */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="listing-description"
              className="block text-sm font-semibold text-navy"
            >
              Description <span className="text-gold">*</span>
            </label>
            <span className="text-[11px] text-text-muted tabular-nums">
              {description.trim().length} / 500
            </span>
          </div>
          <textarea
            id="listing-description"
            name="description"
            rows={4}
            maxLength={500}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearError("description");
            }}
            placeholder="Share specs, included accessories (chargers, bags, cables), and ideal pickup landmarks near your campus or metro station."
            aria-invalid={Boolean(errors.description)}
            className="mt-1.5 w-full rounded-xl border border-border bg-cream/60 px-3.5 py-2.5 text-sm leading-relaxed text-text placeholder:text-text-muted focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
            required
          />
          {errors.description && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
              {errors.description}
            </p>
          )}
        </div>

        {/* Image URL / Upload */}
        <div className="rounded-xl border border-border bg-cream/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-navy">Item Photo</span>

            <div
              role="tablist"
              aria-label="Choose image source"
              className="inline-flex rounded-lg border border-border bg-surface p-0.5 text-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={imageMode === "url"}
                onClick={() => {
                  setImageMode("url");
                  clearError("image");
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  imageMode === "url"
                    ? "bg-navy text-surface"
                    : "text-text-muted hover:text-navy"
                }`}
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                Image URL
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={imageMode === "upload"}
                onClick={() => {
                  setImageMode("upload");
                  clearError("image");
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  imageMode === "upload"
                    ? "bg-navy text-surface"
                    : "text-text-muted hover:text-navy"
                }`}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload File
              </button>
            </div>
          </div>

          {imageMode === "url" ? (
            <div className="mt-3">
              <label htmlFor="listing-image-url" className="sr-only">
                Image URL
              </label>
              <div className="flex gap-2">
                <input
                  id="listing-image-url"
                  name="imageUrl"
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => {
                    setImageUrlInput(e.target.value);
                    setFailedImageUrl(null);
                    clearError("image");
                  }}
                  placeholder="https://images.unsplash.com/photo-..."
                  aria-invalid={Boolean(errors.image)}
                  className="h-11 flex-1 rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-muted focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
                {imageUrlInput && (
                  <button
                    type="button"
                    onClick={handleClearImage}
                    aria-label="Clear image URL"
                    className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-text-muted transition-colors hover:bg-beige hover:text-navy"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-text-muted">
                Paste a direct photo link (e.g., Unsplash) to preview it live.
              </p>
            </div>
          ) : (
            <div className="mt-3">
              <label
                htmlFor="listing-image-file"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center transition-colors hover:border-navy/40 hover:bg-beige/40"
              >
                <Upload className="h-6 w-6 text-navy" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-navy">
                  {uploadedFileName ? uploadedFileName : "Choose a photo from your device"}
                </span>
                <span className="mt-0.5 text-xs text-text-muted">
                  PNG, JPG, or WebP up to 5 MB · local browser preview
                </span>
                <input
                  ref={fileInputRef}
                  id="listing-image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {uploadedPreviewUrl && (
                <button
                  type="button"
                  onClick={handleClearImage}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-text-muted transition-colors hover:text-navy"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove uploaded photo
                </button>
              )}
            </div>
          )}

          {errors.image && (
            <div
              role="alert"
              className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.image}</span>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-text-muted">
            Zero listing fee · Preview-only submission in frontend pilot
          </p>
          <button
            type="submit"
            className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-7 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Publish Listing
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {/* Right: Live Card & Photo Preview */}
      <aside
        aria-label="Live listing preview"
        className="lg:sticky lg:top-20 lg:col-span-5"
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
          Live Card Preview
        </p>

        <article className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_12px_32px_-16px_rgba(27,42,74,0.14)]">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige">
            {previewImageUrl && !imageHasError ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewImageUrl}
                alt={title.trim() || "Listing photo preview"}
                onError={() => setFailedImageUrl(previewImageUrl)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center text-text-muted">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface">
                  <ImageIcon className="h-6 w-6 text-navy/60" aria-hidden="true" />
                </div>
                <p className="text-xs font-medium text-navy">
                  {imageHasError
                    ? "Could not load image preview"
                    : "Photo preview appears here"}
                </p>
                <p className="text-[11px] text-text-muted">
                  {imageHasError
                    ? "Double-check the image URL or try uploading a local photo."
                    : "Paste an image URL or upload a file from your device."}
                </p>
              </div>
            )}

            <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-border bg-cream/95 px-2.5 py-1 text-[11px] font-semibold tracking-tight text-navy shadow-xs">
              {category}
            </span>
            <span className="absolute bottom-3 right-3 rounded-md bg-navy/85 px-2 py-0.5 text-[11px] font-medium text-surface">
              {condition}
            </span>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-1 text-xs text-text-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
              <span>{area}</span>
            </div>

            <h2 className="mt-1.5 text-lg font-bold leading-snug text-navy">
              {title.trim() || "Your item title"}
            </h2>

            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-text-muted">
              {description.trim() ||
                "Describe condition, included accessories, and preferred pickup point in Kolkata."}
            </p>

            <div className="mt-4 border-t border-border/80 pt-3.5 tabular-nums">
              <p className="text-navy">
                <span className="text-2xl font-bold">
                  ₹
                  {dailyPrice && !Number.isNaN(parsedDailyPreview) && parsedDailyPreview > 0
                    ? formatINR(parsedDailyPreview)
                    : "0"}
                </span>
                <span className="ml-1 text-xs font-medium text-text-muted">
                  / day
                </span>
              </p>
              <p className="mt-0.5 text-xs text-text-muted">
                ₹
                {deposit !== "" && !Number.isNaN(parsedDepositPreview) && parsedDepositPreview >= 0
                  ? formatINR(parsedDepositPreview)
                  : "0"}{" "}
                refundable deposit
              </p>
            </div>
          </div>
        </article>
      </aside>
    </div>
  );
}
