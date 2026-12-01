import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import ReCAPTCHA from "react-google-recaptcha";

import {
  ArrowRight,
  Check,
  FileCheck2,
  ShieldCheck,
  Users,
} from "lucide-react";

import { signInWithGoogle, signInWithOtp } from "@/lib/firebaseAuth";
import { requestOtp, verifyOtp } from "@/lib/otpService";

export const Route = createFileRoute("/brsr/login")({
  component: BRSRLogin,
});

function BRSRLogin() {
  const navigate = useNavigate();

  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [recaptchaMounted, setRecaptchaMounted] = useState(false);

  const {
    user,
    loading: authLoading,
    isSuperAdmin,
    isLoggedIn,
    availableTenants,
    needsTenantSelection,
    tenantSelectionError,
    selectTenant,
  } = useAuth();

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMessage, setOtpMessage] = useState("");
  const [otpError, setOtpError] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [selectingTenantId, setSelectingTenantId] = useState<string | null>(
    null,);

  useEffect(() => {
    setRecaptchaMounted(true);
  }, []);


  useEffect(() => {
    if (authLoading || !user) return;

    // Wait until the user selects an organization.
    if (needsTenantSelection) return;

    if (!isLoggedIn) return;

    if (isSuperAdmin) {
      navigate({
        to: "/brsr/tenant-management",
        replace: true,
      });
    } else {
      navigate({
        to: "/brsr/create-report",
        replace: true,
      });
    }
  }, [
    authLoading,
    user,
    isLoggedIn,
    isSuperAdmin,
    needsTenantSelection,
    navigate,
  ]);


  const handleGoogleLogin = async () => {
    if (!recaptchaToken) {
      alert("Please complete reCAPTCHA verification.");
      return;
    }

    try {
      setLoading(true);
      await signInWithGoogle();

      // Do not navigate here.
      // The effect above redirects after AuthContext resolves the role.
    } catch (error) {
      console.error("Google login failed:", error);
      const firebaseError = error as { code?: string };
      if (firebaseError.code === "auth/unauthorized-domain") {
        alert(
          "Google sign-in is not enabled for this website yet. Add brsr-1.web.app to Firebase Console → Authentication → Settings → Authorized domains, then try again.",
        );
      } else if (firebaseError.code === "auth/popup-blocked") {
        alert("Your browser blocked the Google sign-in popup. Allow popups for this site and try again.");
      } else if (firebaseError.code === "auth/popup-closed-by-user") {
        // The user closed the provider window; no error dialog is needed.
      } else {
        alert("Google login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const handleSendOtp = async () => {
    setOtpError("");
    setOtpMessage("");
    if (!email.trim()) {
      setOtpError("Enter your work email address.");
      return;
    }
    if (!recaptchaToken) {
      setOtpError("Complete the email verification first.");
      return;
    }
    setOtpBusy(true);
    try {
      await requestOtp(email, recaptchaToken);
      setOtpSent(true);
      setOtpMessage("A sign-in code was sent to your email.");
      setResendSeconds(60);
      setOtp("");
      recaptchaRef.current?.reset();
      setRecaptchaToken(null);
    } catch (error) {
      const requestError = error as Error & { retryAfterSeconds?: number };
      setOtpError(requestError.message || "Could not send a code. Try again.");
      if (requestError.retryAfterSeconds) setResendSeconds(requestError.retryAfterSeconds);
      recaptchaRef.current?.reset();
      setRecaptchaToken(null);
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError("");
    setOtpMessage("");
    if (!/^\d{6}$/.test(otp.trim())) {
      setOtpError("Enter the six-digit code from your email.");
      return;
    }
    setOtpBusy(true);
    try {
      const result = await verifyOtp(email, otp);
      await signInWithOtp(result.firebaseToken);
      // AuthContext performs the same profile, tenant, and role checks as Google sign-in.
    } catch (error) {
      const verifyError = error as Error & { attemptsRemaining?: number };
      setOtpError(
        verifyError.attemptsRemaining
          ? verifyError.message + " " + verifyError.attemptsRemaining + " attempt" +
            (verifyError.attemptsRemaining === 1 ? "" : "s") + " remaining."
          : verifyError.message || "Could not verify the code. Try again.",
      );
    } finally {
      setOtpBusy(false);
    }
  };



  const handleTenantSelection = async (tenantId: string) => {
    setSelectingTenantId(tenantId);

    try {
      const success = await selectTenant(tenantId);

      if (success) {
        navigate({
          to: "/brsr/create-report",
          replace: true,
        });
      }
    } catch (error) {
      console.error("Failed to select organization:", error);
      alert("Unable to open this organization. Please try again.");
    } finally {
      setSelectingTenantId(null);
    }
  };



  // Keep the existing JSX below this point unchanged.

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F3EF] text-[#061C2B]">

      {/* =========================================================
          TOP ACCENT
      ========================================================= */}

      <div className="relative z-20 h-[3px] bg-[#35A6D8]" />

      {/* =========================================================
          PAGE BACKGROUND
      ========================================================= */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        {/* =====================================================
            CLEAN BACKGROUND
            No blue gradient
        ===================================================== */}

        <div className="absolute inset-0 bg-[#F4F3EF]" />

        {/* =====================================================
            VISIBLE TECHNICAL GRID / LINING PATTERN
        ===================================================== */}

        <div
          className="absolute inset-0 opacity-[0.48]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,28,43,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(6,28,43,0.065) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        {/* Slightly stronger smaller grid */}

        <div
          className="absolute inset-0 opacity-[0.20]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(53,166,216,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(53,166,216,0.08) 1px, transparent 1px)",
            backgroundSize: "112px 112px",
          }}
        />

        {/* =====================================================
            LARGE DECORATIVE RINGS — TOP RIGHT
            Rings intentionally kept
        ===================================================== */}

        <div className="absolute -right-[170px] -top-[190px] h-[560px] w-[560px] rounded-full border border-[#B9DCEB]/70" />

        <div className="absolute -right-[110px] -top-[130px] h-[430px] w-[430px] rounded-full border-[22px] border-[#DCEEF4]/70" />

        <div className="absolute -right-[55px] -top-[75px] h-[310px] w-[310px] rounded-full border border-[#C5E3EE]/80" />

        {/* =====================================================
            LARGE DECORATIVE RINGS — BOTTOM LEFT
            Rings intentionally kept
        ===================================================== */}

        <div className="absolute -bottom-[250px] -left-[220px] h-[570px] w-[570px] rounded-full border border-[#C5E3EE]/60" />

        <div className="absolute -bottom-[190px] -left-[160px] h-[430px] w-[430px] rounded-full border-[20px] border-[#E1F0F5]/80" />

        {/* =====================================================
            SMALL TECHNICAL ACCENTS
        ===================================================== */}

        <div className="absolute left-[7%] top-[25%] h-2 w-2 rounded-full bg-[#35A6D8]/30" />

        <div className="absolute left-[8%] top-[25%] h-8 w-8 rounded-full border border-[#35A6D8]/20" />

        <div className="absolute right-[9%] bottom-[24%] h-2 w-2 rounded-full bg-[#35A6D8]/30" />

        <div className="absolute right-[8.6%] bottom-[23.5%] h-8 w-8 rounded-full border border-[#35A6D8]/20" />

      </div>

      {/* =========================================================
          MAIN LOGIN AREA
      ========================================================= */}

      <main className="relative z-10 flex min-h-[calc(100vh-3px)] items-center px-5 py-8 sm:px-8 lg:px-10">

        <div className="mx-auto grid w-full max-w-[1120px] overflow-hidden rounded-[28px] border border-[#C9DDE5] bg-white shadow-[0_30px_90px_rgba(6,28,43,0.13)] lg:grid-cols-[1.05fr_0.95fr]">

          {/* =====================================================
              LEFT — BRSR BRAND PANEL
          ===================================================== */}

          <section className="relative overflow-hidden bg-[#061C2B] px-7 py-10 sm:px-10 lg:px-12 lg:py-12">

            {/* =================================================
                DARK PANEL GRID
            ================================================= */}

            <div
              className="pointer-events-none absolute inset-0 opacity-[0.24]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(75,174,216,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(75,174,216,0.22) 1px, transparent 1px)",
                backgroundSize: "54px 54px",
              }}
            />

            {/* =================================================
                SUBTLE PANEL HIGHLIGHT
            ================================================= */}

            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(49,155,203,0.05),transparent_45%,rgba(49,155,203,0.03))]" />

            {/* =================================================
                DECORATIVE RINGS — LEFT PANEL
                Kept as part of the design
            ================================================= */}

            <div className="pointer-events-none absolute -right-28 -top-28 h-[380px] w-[380px] rounded-full border-[38px] border-[#0C3044]" />

            <div className="pointer-events-none absolute -right-5 -top-5 h-[230px] w-[230px] rounded-full border-[18px] border-[#10384D]" />

            <div className="pointer-events-none absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full border-[34px] border-[#092A3D]" />

            <div className="relative">

              {/* =================================================
                  PLATFORM LABEL
              ================================================= */}

              <div className="inline-flex items-center gap-2 rounded-full border border-[#31566B] bg-[#0B2A3D] px-4 py-2">

                <span className="h-1.5 w-1.5 rounded-full bg-[#F3A44A]" />

                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8CCBE8]">
                  BRSR REPORTING PLATFORM
                </span>

              </div>

              {/* =================================================
                  HEADING
              ================================================= */}

              <h1 className="mt-7 max-w-[560px] text-[40px] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#F8FAFB] sm:text-[46px]">

                Your BRSR

                <br />

                reporting workspace.

              </h1>

              {/* =================================================
                  DESCRIPTION
              ================================================= */}

              <p className="mt-5 max-w-[520px] text-sm leading-7 text-[#A9BFCC] sm:text-[15px]">

                Bring disclosures, reporting information and supporting
                evidence together in one structured workspace built for
                your organization.

              </p>

              {/* =================================================
                  FEATURES
              ================================================= */}

              <div className="mt-8 space-y-5">

                {/* Feature 1 */}

                <div className="flex items-start gap-3.5">

                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#28536A] bg-[#0B3045]">

                    <FileCheck2 className="size-[17px] text-[#4FB1DE]" />

                  </div>

                  <div className="pt-0.5">

                    <p className="text-[13px] font-bold text-white">
                      Structured BRSR disclosures
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-[#8FA9B7]">
                      Manage information across reporting sections and
                      disclosure areas.
                    </p>

                  </div>

                </div>

                {/* Feature 2 */}

                <div className="flex items-start gap-3.5">

                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#28536A] bg-[#0B3045]">

                    <ShieldCheck className="size-[17px] text-[#4FB1DE]" />

                  </div>

                  <div className="pt-0.5">

                    <p className="text-[13px] font-bold text-white">
                      Evidence-ready information
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-[#8FA9B7]">
                      Keep supporting evidence connected with relevant
                      reporting information.
                    </p>

                  </div>

                </div>

                {/* Feature 3 */}

                <div className="flex items-start gap-3.5">

                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#28536A] bg-[#0B3045]">

                    <Users className="size-[17px] text-[#4FB1DE]" />

                  </div>

                  <div className="pt-0.5">

                    <p className="text-[13px] font-bold text-white">
                      Organization-level workspace
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-[#8FA9B7]">
                      Keep reporting data associated with your organization
                      and its authorized users.
                    </p>

                  </div>

                </div>

              </div>

              {/* =================================================
                  TRUST ROW
              ================================================= */}

              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#234658] pt-5">

                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#8FA9B7]">

                  <Check className="size-3 text-[#4FB1DE]" />

                  9 BRSR Principles

                </span>

                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#8FA9B7]">

                  <Check className="size-3 text-[#4FB1DE]" />

                  Centralized reporting

                </span>

                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#8FA9B7]">

                  <Check className="size-3 text-[#4FB1DE]" />

                  Evidence management

                </span>

              </div>

            </div>

          </section>

          {/* =====================================================
              RIGHT — LOGIN
          ===================================================== */}

          <section className="relative flex items-center bg-white px-7 py-10 sm:px-10 lg:px-12 lg:py-12">

            {/* Subtle neutral background */}

            <div className="pointer-events-none absolute inset-0 bg-[#FFFFFF]" />

            <div className="relative mx-auto w-full max-w-[370px]">

              {/* =================================================
                  LOGIN HEADER
              ================================================= */}

              <div className="text-center">

                <div className="mx-auto flex size-[54px] items-center justify-center rounded-2xl border border-[#C6DFE9] bg-[#EDF7FA] shadow-[0_5px_18px_rgba(49,155,203,0.08)]">

                  <ShieldCheck className="size-6 text-[#319BCB]" />

                </div>

                <h2 className="mt-5 text-[30px] font-extrabold tracking-[-0.025em] text-[#061C2B]">
                  Welcome back
                </h2>

                <p className="mx-auto mt-3 max-w-[320px] text-[13px] leading-6 text-[#718692]">
                  Sign in to access your organization's BRSR
                  reporting workspace.
                </p>

              </div>

              {/* =================================================
                   RECAPTCHA VERIFICATION
              ================================================= */}

              <div className="mt-6 flex justify-center">
                {recaptchaMounted ? (
                  <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={import.meta.env["VITE_RECAPTCHA_SITE_KEY"]}
                    onChange={(token) => setRecaptchaToken(token)}
                    onExpired={() => setRecaptchaToken(null)}
                    onErrored={() => setRecaptchaToken(null)}
                  />
                ) : (
                  <div
                    aria-label="Loading CAPTCHA verification"
                    className="h-[78px] w-[304px] rounded border border-[#D3D3D3] bg-[#FAFAFA]"
                  />
                )}
              </div>

              {/* =================================================
                  EMAIL OTP LOGIN
              ================================================= */}

              <div className="mt-6 space-y-3">
                <label htmlFor="otp-email" className="block text-xs font-semibold text-[#425967]">
                  Sign in with your work email
                </label>
                <input
                  id="otp-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@company.com"
                  disabled={otpBusy}
                  className="w-full rounded-xl border border-[#BCD3DE] bg-white px-4 py-3 text-sm text-[#061C2B] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/15 disabled:opacity-60"
                />
                {otpSent && (
                  <div className="flex gap-2">
                    <input
                      aria-label="Six-digit email sign-in code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otp}
                      onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="6-digit code"
                      disabled={otpBusy}
                      className="min-w-0 flex-1 rounded-xl border border-[#BCD3DE] bg-white px-4 py-3 text-sm tracking-[0.2em] text-[#061C2B] outline-none transition focus:border-[#319BCB] focus:ring-2 focus:ring-[#319BCB]/15 disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={otpBusy || otp.length !== 6}
                      className="rounded-xl bg-[#061C2B] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#10384D] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {otpBusy ? "Verifying…" : "Verify"}
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={otpBusy || resendSeconds > 0 || !recaptchaToken}
                  className="w-full rounded-xl border border-[#BCD3DE] bg-[#F7FAFB] px-4 py-3 text-xs font-bold text-[#12394C] transition hover:border-[#319BCB] hover:bg-[#EDF7FA] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {otpBusy && !otpSent
                    ? "Sending code…"
                    : resendSeconds > 0
                      ? `Send another code in ${resendSeconds}s`
                      : otpSent
                        ? "Resend sign-in code"
                        : "Email me a sign-in code"}
                </button>
                {otpMessage && <p role="status" className="text-xs text-emerald-700">{otpMessage}</p>}
                {otpError && <p role="alert" className="text-xs text-red-700">{otpError}</p>}
              </div>

              {/* =================================================
                  GOOGLE LOGIN
              ================================================= */}

              <div className="mt-8">

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading || otpBusy}
                  className="group flex w-full items-center gap-3 rounded-xl border border-[#BCD3DE] bg-white px-4 py-4 text-[13px] font-bold text-[#061C2B] shadow-[0_4px_14px_rgba(6,28,43,0.045)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#319BCB] hover:bg-[#F9FCFD] hover:shadow-[0_12px_30px_rgba(6,28,43,0.09)] disabled:cursor-not-allowed disabled:opacity-50"
                >

                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE6EB] bg-white text-[15px] font-bold text-[#4285F4]">
                    G
                  </span>

                  <span className="flex-1 text-left">

                    {loading
                      ? "Signing in..."
                      : "Continue with Google"}

                  </span>

                  {!loading && (
                    <ArrowRight className="size-4 text-[#8298A5] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#319BCB]" />
                  )}

                </button>

              </div>

              {/* =================================================
                  SECURITY CARD
              ================================================= */}

              <div className="mt-6 rounded-xl border border-[#D4E3E9] bg-[#F7FAFB] p-4">

                <div className="flex items-start gap-3">

                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5F9]">

                    <ShieldCheck className="size-[15px] text-[#319BCB]" />

                  </div>

                  <div>

                    <p className="text-[11px] font-bold text-[#061C2B]">
                      Secure organization access
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-[#718692]">
                      Your account is checked against your organization's
                      authorized BRSR access before entering the workspace.
                    </p>

                  </div>

                </div>

              </div>

              {/* =================================================
                  BOTTOM NOTE
              ================================================= */}

              <p className="mt-6 text-center text-[10px] leading-5 text-[#8A9DA8]">
                By signing in, you agree to use the BRSR reporting
                platform responsibly.
              </p>

            </div>

          </section>

        </div>


      </main>

      {/* Organization Selection Popup */}
      {needsTenantSelection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061C2B]/65 px-4 py-6 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tenant-selector-title"
            className="w-full max-w-lg rounded-2xl border border-[#C9DDE5] bg-white p-6 shadow-2xl sm:p-8"
          >
            <h2
              id="tenant-selector-title"
              className="text-2xl font-bold text-[#061C2B]"
            >
              Select your organization
            </h2>

            <p className="mb-6 mt-2 text-sm leading-6 text-[#718692]">
              Choose the organization you want to work in.
            </p>

            {tenantSelectionError && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {tenantSelectionError}
              </div>
            )}

            <div className="max-h-[50vh] space-y-3 overflow-y-auto">
              {availableTenants.map((tenant) => {
                const isSelecting =
                  selectingTenantId === tenant.tenantId;

                return (
                  <button
                    key={tenant.tenantId}
                    type="button"
                    disabled={selectingTenantId !== null}
                    onClick={() =>
                      handleTenantSelection(tenant.tenantId)
                    }
                    className="flex w-full items-center gap-4 rounded-xl border border-[#D4E3E9] bg-white p-4 text-left transition hover:border-[#319BCB] hover:bg-[#F5FAFC] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-[#061C2B]">
                        {tenant.tenantName}
                      </p>

                      <p className="mt-1 text-xs text-[#718692]">
                        {isSelecting
                          ? "Opening organization..."
                          : "Open workspace"}
                      </p>
                    </div>

                    {isSelecting && (
                      <span className="size-5 shrink-0 animate-spin rounded-full border-2 border-[#319BCB] border-t-transparent" />
                    )}
                  </button>
                );
              })}
            </div>


            {availableTenants.length === 0 && (
              <p className="rounded-lg border border-[#D4E3E9] bg-[#F7FAFB] p-4 text-sm leading-6 text-[#718692]">
                No organizations are available for your account. Please contact
                your administrator to verify your organization access.
              </p>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
