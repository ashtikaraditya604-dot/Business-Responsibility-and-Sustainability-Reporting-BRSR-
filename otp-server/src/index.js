require('dotenv').config();

const express = require('express');
const { generateOtp, hashOtp, safeEqualHash } = require('./otp');
const otpStore = require('./otpStore');
const zeptomail = require('./zeptomail');
const { resolveUser, mintLoginToken } = require('./resolveUser');
const firebaseAdmin = require('./firebaseAdmin');

const app = express();
const port = Number(process.env.PORT) || 5001;
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim().replace(/\/$/, '')).filter(Boolean);
const projectByOrigin = new Map((process.env.FIREBASE_PROJECT_BY_ORIGIN || '')
  .split(',')
  .map((entry) => entry.trim())
  .filter(Boolean)
  .map((entry) => {
    const separator = entry.lastIndexOf('=');
    return separator > 0
      ? [entry.slice(0, separator).trim().replace(/\/$/, '').toLowerCase(), entry.slice(separator + 1).trim()]
      : ['', ''];
  })
  .filter(([origin, projectId]) => origin && projectId));
const normalizeEmail = (value) => String(value || '').trim().toLowerCase();
const otpKey = (projectId, email) => `${projectId}:${email}`;

function projectForRequest(req, requestedProjectId) {
  if (requestedProjectId) {
    const knownProjects = new Set([
      firebaseAdmin.getDefaultProjectId(),
      ...projectByOrigin.values(),
    ].filter(Boolean));
    if (!knownProjects.has(requestedProjectId)) {
      throw new Error('Firebase project is not configured for this sign-in service.');
    }
    return requestedProjectId;
  }

  const origin = (req.get('origin') || '').replace(/\/$/, '').toLowerCase();
  const configuredProject = projectByOrigin.get(origin);
  if (configuredProject) return configuredProject;

  try {
    const hostname = new URL(origin).hostname;
    const firebaseHostingMatch = hostname.match(/^([a-z0-9-]+)\.(?:web\.app|firebaseapp\.com)$/i);
    if (firebaseHostingMatch) return firebaseHostingMatch[1];
  } catch {
    // Requests without an Origin use the server's configured default project.
  }

  return firebaseAdmin.getDefaultProjectId();
}

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  }
  return res.status(403).json({ error: 'Origin not allowed.' });
});

async function verifyRecaptcha(token, remoteIp) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) throw new Error('reCAPTCHA verification is not configured on the OTP server.');
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set('remoteip', remoteIp);
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST', body, signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error('Could not verify reCAPTCHA. Please try again.');
  const result = await response.json();
  if (!result.success) {
    const errorCodes = Array.isArray(result['error-codes']) ? result['error-codes'] : [];
    console.warn('[reCAPTCHA] verification rejected:', errorCodes.join(', ') || 'no error code returned');
    if (errorCodes.includes('invalid-input-secret') || errorCodes.includes('missing-input-secret')) {
      throw new Error('The reCAPTCHA secret key is invalid or missing on the sign-in server.');
    }
    if (errorCodes.includes('timeout-or-duplicate')) {
      throw new Error('That CAPTCHA expired. Please complete it again.');
    }
    if (errorCodes.includes('invalid-input-response')) {
      throw new Error('Google rejected this CAPTCHA. Check that the site key and secret belong together and that localhost is allowed for the key.');
    }
    throw new Error('reCAPTCHA verification failed. Please check the CAPTCHA and try again.');
  }
}

app.get('/health', (_req, res) => {
  const firebaseProjects = [...new Set([
    firebaseAdmin.getDefaultProjectId(),
    ...projectByOrigin.values(),
    ...allowedOrigins.map((origin) => {
      try {
        return new URL(origin).hostname.match(/^([a-z0-9-]+)\.(?:web\.app|firebaseapp\.com)$/i)?.[1] || '';
      } catch {
        return '';
      }
    }),
  ].filter(Boolean))].map((projectId) => ({
    projectId,
    configured: firebaseAdmin.isConfigured(projectId),
  }));
  res.json({
    ok: true,
    emailConfigured: zeptomail.isConfigured(),
    firebaseAdminConfigured: firebaseProjects.some((project) => project.configured),
    firebaseProjects,
    recaptchaConfigured: Boolean(process.env.RECAPTCHA_SECRET_KEY),
  });
});

app.post('/api/send-otp', async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const recaptchaToken = String(req.body?.recaptchaToken || '');
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (!recaptchaToken) return res.status(400).json({ error: 'Complete the reCAPTCHA verification first.' });
  let projectId;
  try {
    projectId = projectForRequest(req, String(req.body?.projectId || '').trim());
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  const key = otpKey(projectId, email);
  if (!firebaseAdmin.isConfigured(projectId)) {
    return res.status(503).json({ error: `Email sign-in is not configured for Firebase project ${projectId || 'on this site'}.` });
  }
  try {
    await verifyRecaptcha(recaptchaToken, req.ip);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }

  const gate = otpStore.checkResendAllowed(key);
  if (!gate.allowed) return res.status(429).json({ error: gate.retryAfterSeconds > 300 ? 'Too many code requests. Please try again later.' : 'Please wait before requesting another code.', retryAfterSeconds: gate.retryAfterSeconds });
  const isDevConsole = process.env.OTP_LOG_TO_CONSOLE === 'true' && process.env.NODE_ENV !== 'production';
  if (!zeptomail.isConfigured() && !isDevConsole) return res.status(503).json({ error: 'Email delivery is not configured on the sign-in service.' });

  const defaultTtl = Number(process.env.OTP_DEFAULT_EXPIRY_MINUTES) || 5;
  const maximumTtl = Number(process.env.OTP_MAX_EXPIRY_MINUTES) || 10;
  const ttl = Math.min(Math.max(defaultTtl, 1), maximumTtl);
  const code = generateOtp();
  try {
    otpStore.saveOtp(key, hashOtp(code), Date.now() + ttl * 60_000);
    if (isDevConsole) console.info(`[send-otp] DEV CODE for ${email}: ${code}`);
    else await zeptomail.sendOtpEmail({ email, otp: code, expiryMinutes: ttl });
    otpStore.recordSend(key);
    return res.json({ success: true, message: 'Sign-in code sent.' });
  } catch (error) {
    console.error('[send-otp] delivery error:', error.message);
    otpStore.clearOtp(key);
    return res.status(502).json({ error: 'Could not deliver the sign-in email. Please try again.' });
  }
});

app.post('/api/auth/verify-otp', async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const code = String(req.body?.otp || '').trim();
  if (!email || !/^\d{6}$/.test(code)) return res.status(400).json({ error: 'Enter your email and the six-digit code.' });
  let projectId;
  try {
    projectId = projectForRequest(req, String(req.body?.projectId || '').trim());
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  const key = otpKey(projectId, email);
  const stored = otpStore.getOtp(key);
  if (!stored) return res.status(400).json({ error: 'No active code found. Request a new one.' });
  if (Date.now() > stored.expiresAt) {
    otpStore.clearOtp(key);
    return res.status(400).json({ error: 'That code has expired. Request a new one.' });
  }
  if (!safeEqualHash(stored.otpHash, hashOtp(code))) {
    const attempts = otpStore.recordFailedAttempt(key);
    if (attempts >= (Number(process.env.OTP_MAX_VERIFY_ATTEMPTS) || 5)) {
      otpStore.clearOtp(key);
      return res.status(429).json({ error: 'Too many incorrect attempts. Request a new code.' });
    }
    return res.status(400).json({ error: 'That code is incorrect.', attemptsRemaining: (Number(process.env.OTP_MAX_VERIFY_ATTEMPTS) || 5) - attempts });
  }

  otpStore.clearOtp(key);
  try {
    const access = await resolveUser(email, projectId);
    if (!access.found) return res.status(403).json({ error: 'This email is not authorized for the BRSR workspace. Contact your administrator.' });
    const firebaseToken = await mintLoginToken(email, projectId);
    return res.json({ verified: true, email, firebaseToken });
  } catch (error) {
    console.error('[verify-otp] access resolution error:', error.message);
    return res.status(503).json({ error: 'Unable to confirm BRSR access right now. Please try again later.' });
  }
});

app.use((error, _req, res, _next) => {
  console.error('[OTP server] request error:', error.message);
  res.status(500).json({ error: 'The sign-in service encountered an error.' });
});

if (require.main === module) {
  app.listen(port, () => console.info(`[BRSR OTP server] listening on port ${port}`));
}

module.exports = app;
