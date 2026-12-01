const WINDOW_MS = Math.max(1, Number(process.env.OTP_SEND_WINDOW_MINUTES) || 30) * 60 * 1000;
const MAX_SENDS = Math.max(1, Number(process.env.OTP_MAX_SENDS_PER_WINDOW) || 5);
const SHORT_COOLDOWN_MS = Math.max(1, Number(process.env.OTP_RESEND_COOLDOWN_SECONDS) || 60) * 1000;
const EXTENDED_COOLDOWN_MS = Math.max(1, Number(process.env.OTP_EXTENDED_COOLDOWN_MINUTES) || 5) * 60 * 1000;
const SHORT_COOLDOWN_SENDS = 3;
const store = new Map();

function fresh() {
  return { otpHash: null, expiresAt: 0, attempts: 0, sends: 0, lastSentAt: 0, cooldownUntil: 0 };
}

function prune(email) {
  const entry = store.get(email);
  if (entry && entry.lastSentAt && Date.now() - entry.lastSentAt > WINDOW_MS) store.delete(email);
}

function entryFor(email) {
  prune(email);
  let entry = store.get(email);
  if (!entry) {
    entry = fresh();
    store.set(email, entry);
  }
  return entry;
}

function checkResendAllowed(email) {
  prune(email);
  const entry = store.get(email);
  const now = Date.now();
  if (!entry) return { allowed: true };
  if (entry.sends >= MAX_SENDS) return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((entry.lastSentAt + WINDOW_MS - now) / 1000)) };
  if (entry.cooldownUntil > now) return { allowed: false, retryAfterSeconds: Math.ceil((entry.cooldownUntil - now) / 1000) };
  return { allowed: true };
}

function saveOtp(email, otpHash, expiresAt) {
  const entry = entryFor(email);
  entry.otpHash = otpHash;
  entry.expiresAt = expiresAt;
  entry.attempts = 0;
}

function recordSend(email) {
  const entry = entryFor(email);
  const previous = entry.sends++;
  entry.lastSentAt = Date.now();
  entry.cooldownUntil = Date.now() + (previous < SHORT_COOLDOWN_SENDS ? SHORT_COOLDOWN_MS : EXTENDED_COOLDOWN_MS);
}

function getOtp(email) {
  prune(email);
  const entry = store.get(email);
  return entry?.otpHash ? entry : null;
}

function recordFailedAttempt(email) {
  const entry = store.get(email);
  return entry ? ++entry.attempts : 0;
}

function clearOtp(email) {
  const entry = store.get(email);
  if (entry) Object.assign(entry, { otpHash: null, expiresAt: 0, attempts: 0 });
}

module.exports = { checkResendAllowed, saveOtp, recordSend, getOtp, recordFailedAttempt, clearOtp };
