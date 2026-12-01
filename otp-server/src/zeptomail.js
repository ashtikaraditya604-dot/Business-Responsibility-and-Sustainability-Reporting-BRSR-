function isConfigured() {
  return Boolean(process.env.ZEPTO_API_URL && process.env.ZEPTO_AUTH_HEADER && process.env.ZEPTO_FROM_ADDRESS);
}

async function sendOtpEmail({ email, otp, expiryMinutes }) {
  const product = process.env.OTP_PRODUCT_NAME || 'OmneVu BRSR';
  const fromName = process.env.ZEPTO_FROM_NAME || product;
  const mins = Number(expiryMinutes) || 5;
  const response = await fetch(process.env.ZEPTO_API_URL, {
    method: 'POST',
    headers: {
      Authorization: process.env.ZEPTO_AUTH_HEADER,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      from: { address: process.env.ZEPTO_FROM_ADDRESS, name: fromName },
      to: [{ email_address: { address: email, name: email.split('@')[0] } }],
      subject: `Your ${product} sign-in code`,
      htmlbody: `<div style="font-family:Arial,sans-serif;color:#1e293b;max-width:420px"><h2>Your sign-in code</h2><p style="font-size:28px;letter-spacing:6px;font-weight:700">${otp}</p><p>This code expires in ${mins} minutes. If you did not request it, you can ignore this email.</p></div>`,
      textbody: `Your ${product} sign-in code is ${otp}. It expires in ${mins} minutes. If you did not request it, ignore this email.`,
    }),
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Email provider rejected the message (${response.status}): ${details.slice(0, 500)}`);
  }
}

module.exports = { isConfigured, sendOtpEmail };
