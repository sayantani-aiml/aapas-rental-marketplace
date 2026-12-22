"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react";
import { AapasLogo } from "@/components/AapasLogo";

type AuthMode = "signin" | "signup";

const CAMPUS_AREAS = [
  "Jadavpur University",
  "Salt Lake / Sector V",
  "College Street",
  "Gariahat",
  "Techno Main",
] as const;

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  area?: string;
  phone?: string;
}

export function AuthClient() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [area, setArea] = useState<string>(CAMPUS_AREAS[0]);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrors({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    try {
      window.localStorage.setItem("aapas_user", "true");
      if (fullName.trim()) {
        window.localStorage.setItem("aapas_user_name", fullName.trim());
      }
      window.dispatchEvent(new Event("aapas-auth-change"));
    } catch {
      // Ignore storage errors in restricted contexts
    }
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_12px_36px_-20px_rgba(27,42,74,0.14)] sm:p-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <AapasLogo />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-navy">
            {mode === "signin" ? "Welcome back" : "Join your local circle"}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {mode === "signin"
              ? "Sign in to manage your Kolkata rentals and bookings."
              : "Create your AAPAS account to borrow or earn from idle gear."}
          </p>
        </div>

        {/* Tab Toggle */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-6 grid grid-cols-2 rounded-full border border-border bg-beige/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            onClick={() => switchMode("signin")}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              mode === "signin"
                ? "bg-navy text-surface"
                : "text-text-muted hover:text-navy"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => switchMode("signup")}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              mode === "signup"
                ? "bg-navy text-surface"
                : "text-text-muted hover:text-navy"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-full-name"
                className="mb-1.5 block text-xs font-semibold text-navy"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  id="auth-full-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Arjun Chatterjee"
                  className={`h-11 w-full rounded-xl border bg-cream/50 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 ${
                    errors.fullName
                      ? "border-red-500/70"
                      : "border-border focus:border-navy/40"
                  }`}
                />
              </div>
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-700">{errors.fullName}</p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@jadavpuruniversity.in"
                className={`h-11 w-full rounded-xl border bg-cream/50 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 ${
                  errors.email
                    ? "border-red-500/70"
                    : "border-border focus:border-navy/40"
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-700">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "signin" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className={`h-11 w-full rounded-xl border bg-cream/50 pl-9 pr-10 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 ${
                  errors.password
                    ? "border-red-500/70"
                    : "border-border focus:border-navy/40"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-text-muted hover:text-navy"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-700">{errors.password}</p>
            )}
          </div>

          {mode === "signup" && (
            <>
              <div>
                <label
                  htmlFor="auth-area"
                  className="mb-1.5 block text-xs font-semibold text-navy"
                >
                  College / Kolkata Area
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold"
                    aria-hidden="true"
                  />
                  <select
                    id="auth-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className={`h-11 w-full cursor-pointer appearance-none rounded-xl border bg-cream/50 pl-9 pr-4 text-sm text-text focus:outline-none focus:ring-2 focus:ring-navy/15 ${
                      errors.area
                        ? "border-red-500/70"
                        : "border-border focus:border-navy/40"
                    }`}
                  >
                    {CAMPUS_AREAS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.area && (
                  <p className="mt-1 text-xs text-red-700">{errors.area}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-phone"
                  className="mb-1.5 block text-xs font-semibold text-navy"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98300 12345"
                    className={`h-11 w-full rounded-xl border bg-cream/50 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 ${
                      errors.phone
                        ? "border-red-500/70"
                        : "border-border focus:border-navy/40"
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
                )}
              </div>
            </>
          )}

          <button
            type="submit"
            className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-navy px-4 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            {mode === "signin" ? "Sign In" : "Create Account"}
          </button>

          <p className="text-center text-xs text-text-muted">
            Demo mode: click {mode === "signin" ? "Sign In" : "Create Account"} to
            explore the dashboard.
          </p>
        </form>

        {/* Trust Footer Note */}
        <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-border pt-4 text-xs text-text-muted">
          <ShieldCheck className="h-4 w-4 text-verified" aria-hidden="true" />
          <span>Verified Kolkata student &amp; neighbor community</span>
        </div>
      </div>
    </div>
  );
}
