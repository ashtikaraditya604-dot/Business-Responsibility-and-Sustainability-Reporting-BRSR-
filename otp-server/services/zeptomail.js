const axios = require("axios");

const sendOtpEmail = async (email, otp) => {
  try {
    const response = await axios.post(
      process.env.ZEPTO_API_URL,
      {
        from: {
          address: process.env.ZEPTO_FROM_ADDRESS,
          name: process.env.ZEPTO_FROM_NAME,
        },
        to: [
          {
            email_address: {
              address: email,
            },
          },
        ],
        subject: `Your ${process.env.OTP_PRODUCT_NAME} Login OTP`,
        htmlbody: `
          <div style="font-family: Arial, sans-serif;">
            <h2>Your BRSR Login OTP</h2>
            <p>Your verification code is:</p>
            <h1>${otp}</h1>
            <p>This OTP is valid for 5 minutes.</p>
            <p>Please do not share this code with anyone.</p>
          </div>
        `,
      },
      {
        headers: {
          Authorization: process.env.ZEPTO_AUTH_HEADER,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("OTP email sent successfully:", email);

    return response.data;
  } catch (error) {
    console.error(
      "ZeptoMail error:",
      error.response?.data || error.message
    );

    throw new Error("Failed to send OTP email");
  }
};

module.exports = { sendOtpEmail };