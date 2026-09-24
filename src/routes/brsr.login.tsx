import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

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
    <div className="min-h-screen bg-[#FFFFFF] px-4 py-16">
      <div className="mx-auto max-w-md">

        {/* Heading */}
        <div className="text-center">
          <div
            className="mx-auto inline-flex items-center gap-2 rounded-full px-4 py-2"
            style={{
              backgroundColor: "#F3EFFC",
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: "#7C3AED",
              }}
            />

            <span
              className="text-xs font-bold tracking-[0.12em]"
              style={{
                color: "#6D28D9",
              }}
            >
              BRSR PLATFORM
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#1A0F2E]">
            Sign in to continue
          </h1>

          <p className="mt-3 text-[#6B6480]">
            Sign in with your Google account to create and manage
            your BRSR reports.
          </p>
        </div>

        {/* Login Card */}
        <div
          className="mt-8 rounded-3xl bg-white p-8"
          style={{
            border: "1px solid #ECE9F4",
            boxShadow:
              "0 20px 60px rgba(124,58,237,0.12)",
          }}
        >
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border px-5 py-3.5 font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              borderColor: "#ECE9F4",
              color: "#1A0F2E",
            }}
          >
            <span className="text-lg font-bold">G</span>

            {loading
              ? "Signing in..."
              : "Continue with Google"}
          </button>

          <p className="mt-6 text-center text-xs leading-relaxed text-[#6B6480]">
            By signing in, you agree to use the BRSR reporting
            platform responsibly.
          </p>
        </div>
      </div>
    </div>
  );
}