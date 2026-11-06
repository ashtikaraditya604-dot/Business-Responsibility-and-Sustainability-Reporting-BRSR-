const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { auth, db } = require("./config/firebase-admin");
const { sendOtpEmail } = require("./services/zeptomail");
const { sendOTP } = require("./services/otp");

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:8080",
    ],
  })
);

app.use(express.json());

// Server health check
app.get("/", (req, res) => {
  res.send("BRSR OTP Server is running");
});

// Firebase connection test
app.get("/test-firebase", async (req, res) => {
  try {
    const projectId = auth.app.options.projectId;

    await db.collection("users").limit(1).get();

    res.json({
      success: true,
      message: "Firebase Admin connected successfully",
      projectId,
    });
  } catch (error) {
    console.error("Firebase connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Firebase connection failed",
    });
  }
});


app.post("/api/send-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    // Generate and store OTP hash
    const otp = sendOTP(email);

    // Send OTP through ZeptoMail
    await sendOtpEmail(email, otp);

    return res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("Send OTP error:", error.message);

if (error.response) {
  console.error("ZeptoMail status:", error.response.status);
  console.error("ZeptoMail response:", error.response.data);
}

    const isCooldown = error.message.includes("wait before");

    return res.status(isCooldown ? 429 : 500).json({
      success: false,
      message: isCooldown
        ? error.message
        : "Unable to send OTP. Please try again.",
    });
  }
});


// Temporary ZeptoMail test endpoint
app.post("/test-email", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required",
      });
    }

    await sendOtpEmail(email, "123456");

    return res.json({
      success: true,
      message: "Test email sent successfully",
    });
  } catch (error) {
    console.error("Test email failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send test email",
    });
  }
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`BRSR OTP Server running on port ${PORT}`);
});
