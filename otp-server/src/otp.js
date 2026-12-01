const crypto = require('node:crypto');

function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashOtp(otp) {
  const pepper = process.env.OTP_PEPPER;
  if (!pepper || pepper.length < 32) {
    throw new Error('OTP_PEPPER must be configured with at least 32 characters.');
  }
  return crypto.createHmac('sha256', pepper).update(String(otp)).digest('hex');
}

function safeEqualHash(left, right) {
  const a = Buffer.from(String(left || ''), 'hex');
  const b = Buffer.from(String(right || ''), 'hex');
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { generateOtp, hashOtp, safeEqualHash };
