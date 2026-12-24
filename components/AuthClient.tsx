"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { AapasLogo } from "@/components/AapasLogo";
import {
  ApiError,
  forgotPassword,
  loginUser,
  registerUser,
  resetPassword,
  setAuthSession,
} from "@/lib/api";

type AuthMode = "signin" | "signup" | "forgot-email" | "forgot-reset";

const CAMPUS_AREAS = [
  "Jadavpur University",
  "Salt Lake / Sector V",
  "College Street",
  "Gariahat",
  "Techno Main",
] as const;

export function AuthClient() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [area, setArea] = useState<string>(CAMPUS_AREAS[0]);
  const [phone, setPhone] = useState("");

  // Forgot-password state
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDemoReset, setIsDemoReset] = useState(false);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
    if (nextMode !== "forgot-reset") {
      setIsDemoReset(false);
    }
    if (nextMode === "signin" || nextMode === "signup") {
      setSuccessMessage(null);
    }
  }

  function loginWithDemoFallback() {
    const demoUser = {
      id: 1,
      name: fullName.trim() || "Arjun Chatterjee",
      email: email.trim() || "arjun@aapas.demo",
      collegeOrArea: area || "Salt Lake / Sector V",
      phone: phone.trim() || "9876543210",
      createdAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem("aapas_token", "demo-token");
      window.localStorage.setItem("aapas_user", JSON.stringify(demoUser));
      window.dispatchEvent(new Event("aapas-auth-change"));
    } catch {
      // Ignore storage errors in restricted contexts
    }

    router.push("/dashboard");
  }

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === "signin") {
        const res = await loginUser({
          email: email.trim(),
          password,
        });
        setAuthSession(res.token, res.user);
        router.push("/dashboard");
        return;
      }

      if (mode === "signup") {
        const res = await registerUser({
          name: fullName.trim(),
          email: email.trim(),
          password,
          collegeOrArea: area,
          phone: phone.trim(),
        });
        setAuthSession(res.token, res.user);
        router.push("/dashboard");
        return;
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
        setIsSubmitting(false);
        return;
      }
      // Backend server offline / unreachable: fall back gracefully to Demo Mode
      loginWithDemoFallback();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleForgotEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your account email.");
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await forgotPassword(trimmedEmail);
      setIsDemoReset(false);
      setSuccessMessage(res.message);
      setMode("forgot-reset");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        // Offline Demo Mode fallback so UI flow remains testable during demos
        setIsDemoReset(true);
        setSuccessMessage(
          "Backend is offline — Demo Mode active. Enter any 6-digit code to preview the reset flow."
        );
        setMode("forgot-reset");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    const trimmedEmail = email.trim();
    const trimmedOtp = otp.trim();

    if (!/^\d{6}$/.test(trimmedOtp)) {
      setErrorMessage("Please enter the 6-digit verification code.");
      setIsSubmitting(false);
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters long.");
      setIsSubmitting(false);
      return;
    }

    if (isDemoReset) {
      setIsDemoReset(false);
      setOtp("");
      setNewPassword("");
      setMode("signin");
      setSuccessMessage("Demo password reset complete. You can now sign in.");
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await resetPassword(trimmedEmail, trimmedOtp, newPassword);
      setOtp("");
      setNewPassword("");
      setMode("signin");
      setSuccessMessage(
        res.message || "Password reset successfully. You can now sign in."
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          "Could not reach the server. Please check that the backend is running."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const isForgotMode = mode === "forgot-email" || mode === "forgot-reset";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_12px_36px_-20px_rgba(27,42,74,0.14)] sm:p-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <AapasLogo />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-navy">
            {mode === "signin" && "Welcome back"}
            {mode === "signup" && "Join your local circle"}
            {mode === "forgot-email" && "Reset your password"}
            {mode === "forgot-reset" && "Enter verification code"}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {mode === "signin" &&
              "Sign in to manage your Kolkata rentals and bookings."}
            {mode === "signup" &&
              "Create your AAPAS account to borrow or earn from idle gear."}
            {mode === "forgot-email" &&
              "We'll send a 6-digit verification code to your email."}
            {mode === "forgot-reset" &&
              `Enter the 6-digit code sent to ${email.trim() || "your email"}.`}
          </p>
        </div>

        {/* Tab Toggle (Sign In / Create Account) */}
        {!isForgotMode && (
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
        )}

        {/* API / Demo Mode Note */}
        {!isForgotMode && (
          <div className="mt-5 flex items-center justify-center gap-1.5 rounded-full border border-gold/30 bg-[#FBF4E6] px-3.5 py-1.5 text-xs font-medium text-[#8F6520]">
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-gold"
              aria-hidden="true"
            />
            <span>Live API with automatic Demo Mode fallback.</span>
          </div>
        )}

        {/* Feedback Banners */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#2A7B5F]/30 bg-[#E6F3EE] px-3.5 py-2.5 text-xs font-medium text-[#2A7B5F]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Sign In / Sign Up Form */}
        {!isForgotMode && (
          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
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
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Arjun Chatterjee"
                    className="h-11 w-full rounded-xl border border-border bg-cream/50 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
                  />
                </div>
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
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@jadavpuruniversity.in"
                  className="h-11 w-full rounded-xl border border-border bg-cream/50 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-navy"
                >
                  Password
                </label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot-email")}
                    className="cursor-pointer text-xs font-semibold text-[#C9963E] transition-colors hover:text-[#1B2A4A] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="h-11 w-full rounded-xl border border-border bg-cream/50 pl-9 pr-10 text-sm text-text placeholder:text-text-muted focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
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
                      required
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-border bg-cream/50 pl-9 pr-4 text-sm text-text focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
                    >
                      {CAMPUS_AREAS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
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
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98300 12345"
                      className="h-11 w-full rounded-xl border border-border bg-cream/50 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {mode === "signin"
                ? isSubmitting
                  ? "Signing In..."
                  : "Sign In"
                : isSubmitting
                  ? "Creating Account..."
                  : "Create Account"}
            </button>
          </form>
        )}

        {/* Step 1: Forgot Password — Email */}
        {mode === "forgot-email" && (
          <form onSubmit={handleForgotEmailSubmit} className="mt-6 space-y-4">
            <div className="rounded-xl border border-[#E2D9CC] bg-[#F0E8DC] px-3.5 py-2.5 text-xs text-[#1B2A4A]">
              Step 1 of 2 — Enter the email registered with your AAPAS account.
            </div>

            <div>
              <label
                htmlFor="forgot-email-input"
                className="mb-1.5 block text-xs font-semibold text-navy"
              >
                Account Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  id="forgot-email-input"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@jadavpuruniversity.in"
                  className="h-11 w-full rounded-xl border border-border bg-cream/50 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {isSubmitting ? "Sending Code..." : "Send 6-Digit Code"}
            </button>

            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-text-muted transition-colors hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Sign In
            </button>
          </form>
        )}

        {/* Step 2: Forgot Password — OTP + New Password */}
        {mode === "forgot-reset" && (
          <form onSubmit={handleResetPasswordSubmit} className="mt-6 space-y-4">
            <div className="rounded-xl border border-[#C9963E]/40 bg-[#F0E8DC] px-3.5 py-2.5 text-xs text-[#1B2A4A]">
              Step 2 of 2 — Check your inbox for the 6-digit code (expires in 15
              min).
            </div>

            <div>
              <label
                htmlFor="reset-otp"
                className="mb-1.5 block text-xs font-semibold text-navy"
              >
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9963E]"
                  aria-hidden="true"
                />
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="123456"
                  className="h-11 w-full rounded-xl border border-[#C9963E]/60 bg-cream/60 pl-9 pr-3 font-mono text-base font-bold tracking-[0.35em] text-navy placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-text-muted focus:border-navy/50 focus:outline-none focus:ring-2 focus:ring-gold/25"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reset-new-password"
                className="mb-1.5 block text-xs font-semibold text-navy"
              >
                New Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  id="reset-new-password"
                  type={showNewPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="h-11 w-full rounded-xl border border-border bg-cream/50 pl-9 pr-10 text-sm text-text placeholder:text-text-muted focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={
                    showNewPassword ? "Hide new password" : "Show new password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-text-muted hover:text-navy"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-surface transition-colors hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {isSubmitting ? "Updating Password..." : "Reset Password"}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => switchMode("forgot-email")}
                className="cursor-pointer font-semibold text-[#C9963E] hover:text-[#1B2A4A] hover:underline"
              >
                Resend code
              </button>
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-text-muted hover:text-navy"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* Trust Footer Note */}
        <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-border pt-4 text-xs text-text-muted">
          <ShieldCheck className="h-4 w-4 text-verified" aria-hidden="true" />
          <span>Verified Kolkata student &amp; neighbor community</span>
        </div>
      </div>
    </div>
  );
}
