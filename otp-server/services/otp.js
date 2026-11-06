
const crypto = require("crypto");

const OTP_EXPIRY_MINUTES = Number(
  process.env.OTP_DEFAULT_EXPIRY_MINUTES || 5
);

const MAX_VERIFY_ATTEMPTS = Number(
  process.env.OTP_MAX_VERIFY_ATTEMPTS || 5
);

const RESEND_COOLDOWN_SECONDS = Number(
  process.env.OTP_RESEND_COOLDOWN_SECONDS || 60
);

// Temporary in-memory OTP storage
const otpStore = new Map();

// Generate a random six-digit OTP
function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

// Hash OTP using HMAC
function hashOTP(email, otp) {
  const pepper = process.env.OTP_PEPPER;

  if (!pepper) {
    throw new Error("OTP_PEPPER is not configured");
  }

  return crypto
    .createHmac("sha256", pepper)
    .update(`${email.toLowerCase()}:${otp}`)
    .digest("hex");
}

// Generate and store OTP
function sendOTP(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = otpStore.get(normalizedEmail);
  const now = Date.now();

  if (
    existing &&
    now - existing.createdAt < RESEND_COOLDOWN_SECONDS * 1000
  ) {
    throw new Error("Please wait before requesting another OTP");
  }

  const otp = generateOTP();

  otpStore.set(normalizedEmail, {
    hash: hashOTP(normalizedEmail, otp),
    createdAt: now,
    expiresAt: now + OTP_EXPIRY_MINUTES * 60 * 1000,
    attempts: 0,
  });

  return otp;
}

// Verify OTP
function verifyOTP(email, enteredOTP) {
  const normalizedEmail = email.trim().toLowerCase();
  const record = otpStore.get(normalizedEmail);

  if (!record) {
    return {
      success: false,
      message: "OTP not found or expired",
    };
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(normalizedEmail);

    return {
      success: false,
      message: "OTP has expired",
    };
  }

  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    otpStore.delete(normalizedEmail);

    return {
      success: false,
      message: "Maximum attempts exceeded",
    };
  }

  record.attempts += 1;

  const submittedHash = hashOTP(normalizedEmail, enteredOTP);

  const expected = Buffer.from(record.hash, "hex");
  const submitted = Buffer.from(submittedHash, "hex");

  const isValid =
    expected.length === submitted.length &&
    crypto.timingSafeEqual(expected, submitted);

  if (!isValid) {
    return {
      success: false,
      message: "Invalid OTP",
    };
  }

  otpStore.delete(normalizedEmail);

  return {
    success: true,
  };
}

module.exports = {
  sendOTP,
  verifyOTP,
};
