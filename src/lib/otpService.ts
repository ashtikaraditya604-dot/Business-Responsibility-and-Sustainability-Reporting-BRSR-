import { auth } from "@/lib/firebase.config";

const configuredApiBase = import.meta.env.VITE_OTP_API_URL?.trim().replace(/\/+$/, "");
const isLoopbackApi = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?:[:/]|$)/i.test(
  configuredApiBase ?? "",
);
const API_BASE = import.meta.env.DEV
  ? configuredApiBase || "http://localhost:5001"
  : isLoopbackApi
    ? undefined
    : configuredApiBase;

type OtpVerifyResponse = {
  verified: true;
  email: string;
  firebaseToken: string;
};

type ApiError = Error & { retryAfterSeconds?: number; attemptsRemaining?: number };

async function postJson<T>(path: string, body: Record<string, string | number>) {
  if (!API_BASE) {
    throw new Error("OTP sign-in is not configured for this site yet.");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Unable to reach the sign-in service. Check your connection and try again.");
  }

  const data = await response.json().catch(() => ({})) as Record<string, unknown>;
  if (!response.ok) {
    const error = new Error(typeof data["error"] === "string" ? data["error"] : "Request failed. Please try again.") as ApiError;
    if (typeof data["retryAfterSeconds"] === "number") error.retryAfterSeconds = data["retryAfterSeconds"];
    if (typeof data["attemptsRemaining"] === "number") error.attemptsRemaining = data["attemptsRemaining"];
    throw error;
  }
  return data as T;
}

function currentProjectId() {
  const projectId = auth.app.options.projectId;
  if (!projectId) throw new Error("Firebase project is not configured for this site.");
  return projectId;
}

export function requestOtp(email: string, recaptchaToken: string) {
  return postJson<{ success: true }>("/api/send-otp", {
    email: email.trim().toLowerCase(),
    recaptchaToken,
    projectId: currentProjectId(),
  });
}

export function verifyOtp(email: string, otp: string) {
  return postJson<OtpVerifyResponse>("/api/auth/verify-otp", {
    email: email.trim().toLowerCase(),
    otp: otp.trim(),
    projectId: currentProjectId(),
  });
}
