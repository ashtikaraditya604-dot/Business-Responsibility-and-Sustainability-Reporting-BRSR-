import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  FileCheck2,
  ShieldCheck,
  Users,
} from "lucide-react";

import { signInWithGoogle } from "@/lib/firebaseAuth";

export const Route = createFileRoute("/brsr/login")({
  component: BRSRLogin,
});

function BRSRLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      await signInWithGoogle();

      navigate({
        to: "/brsr",
        search: {
          reportId: undefined,
        },
      });
    } catch (error) {
      console.error("Google login failed:", error);
      alert("Google login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#071B2B]">
      {/* Top accent */}
      <div className="h-1 bg-[#5BA9D6]" />

      <main className="flex min-h-[calc(100vh-4px)] items-center px-6 py-12 lg:px-10">
        <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-3xl border border-[#D6E3EB] bg-white shadow-[0_24px_70px_rgba(7,27,43,0.08)] lg:grid-cols-[1.1fr_0.9fr]">

          {/* =====================================================
              LEFT — PRODUCT INTRODUCTION
          ===================================================== */}
          <section className="relative overflow-hidden border-b border-[#DCE7EF] bg-[#F8FBFD] px-7 py-10 sm:px-10 lg:border-b-0 lg:border-r lg:px-12 lg:py-14">

            {/* Decorative background */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border-[40px] border-[#E8F3F8]" />

            <div className="relative">

              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9DCE8] bg-white px-4 py-2">
                <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />

                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#28688F]">
                  BRSR REPORTING PLATFORM
                </span>
              </div>

              <h1 className="mt-7 text-4xl font-bold leading-[1.05] tracking-tight text-[#071B2B] sm:text-5xl">
                Your BRSR
                <br />
                reporting workspace.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-[#587184]">
                Bring disclosures, reporting information and supporting
                evidence together in one structured workspace built for
                your organization.
              </p>


              {/* Product highlights */}
              <div className="mt-9 space-y-4">

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FB]">
                    <FileCheck2 className="size-4 text-[#4D9AC6]" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#071B2B]">
                      Structured BRSR disclosures
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#718798]">
                      Manage information across reporting sections and
                      disclosure areas.
                    </p>
                  </div>
                </div>


                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FB]">
                    <ShieldCheck className="size-4 text-[#4D9AC6]" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#071B2B]">
                      Evidence-ready information
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#718798]">
                      Keep supporting evidence connected with relevant
                      reporting information.
                    </p>
                  </div>
                </div>


                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FB]">
                    <Users className="size-4 text-[#4D9AC6]" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#071B2B]">
                      Organization-level workspace
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#718798]">
                      Keep reporting data associated with your organization
                      and its authorized users.
                    </p>
                  </div>
                </div>

              </div>


              {/* Small trust row */}
              <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#DCE7EF] pt-6 text-xs text-[#718798]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-[#4D9AC6]" />
                  9 BRSR Principles
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-[#4D9AC6]" />
                  Centralized reporting
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-[#4D9AC6]" />
                  Evidence management
                </span>
              </div>

            </div>
          </section>


          {/* =====================================================
              RIGHT — LOGIN
          ===================================================== */}
          <section className="flex items-center bg-white px-7 py-10 sm:px-10 lg:px-12 lg:py-14">

            <div className="mx-auto w-full max-w-sm">

              <div className="text-center">

                <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-[#C9DCE8] bg-[#F0F7FB]">
                  <ShieldCheck className="size-6 text-[#4D9AC6]" />
                </div>

                <h2 className="mt-6 text-3xl font-bold tracking-tight text-[#071B2B]">
                  Welcome back
                </h2>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#718798]">
                  Sign in to access your organization's BRSR reporting
                  workspace.
                </p>

              </div>


              {/* Login action */}
              <div className="mt-8">

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl border border-[#C9DCE8] bg-white px-5 py-4 text-sm font-semibold text-[#071B2B] shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#8FBDD6] hover:bg-[#F8FBFD] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex size-7 items-center justify-center rounded-md border border-[#E1E9EE] bg-white text-sm font-bold text-[#4285F4]">
                    G
                  </span>

                  <span>
                    {loading
                      ? "Signing in..."
                      : "Continue with Google"}
                  </span>

                  {!loading && (
                    <ArrowRight className="ml-auto size-4 text-[#8AA0AF] transition-transform group-hover:translate-x-0.5" />
                  )}
                </button>

              </div>


              {/* Security note */}
              <div className="mt-6 rounded-xl border border-[#DCE8EF] bg-[#F8FAFC] p-4">
                <div className="flex items-start gap-3">

                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#4D9AC6]" />

                  <div>
                    <p className="text-xs font-semibold text-[#071B2B]">
                      Secure organization access
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#718798]">
                      Your account is checked against your organization's
                      authorized BRSR access before entering the workspace.
                    </p>
                  </div>

                </div>
              </div>


              {/* Bottom note */}
              <p className="mt-6 text-center text-xs leading-5 text-[#8AA0AF]">
                By signing in, you agree to use the BRSR reporting
                platform responsibly.
              </p>

            </div>

          </section>

        </div>
      </main>
    </div>
  );
}