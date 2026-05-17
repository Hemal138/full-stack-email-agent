import nodemailer from "nodemailer";
import { google } from "googleapis";

const OAuth2 = google.auth.OAuth2;

// ================= OAUTH CLIENT =================

const oauth2Client = new OAuth2(
  process.env.CLIENT_ID,
  process.env.CLIENT_SECRET,
  "https://developers.google.com/oauthplayground"
);

// Set refresh token
oauth2Client.setCredentials({
  refresh_token: process.env.REFRESH_TOKEN,
});

// ================= CREATE TRANSPORTER =================

async function createTransporter() {
  try {
    const accessToken = await oauth2Client.getAccessToken();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: process.env.MAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN,
        accessToken: accessToken.token,
      },
    });

    return transporter;
  } catch (error) {
    console.error("❌ Error creating transporter:", error);
  }
}

// ================= SEND EMAIL =================

export async function sendEmail({
  to,
  subject,
  html,
  text = "",
}) {
  try {
    const transporter = await createTransporter();

    const mailOptions = {
      from: process.env.MAIL_USER,
      to,
      subject,
      html,
      text,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("✅ Email sent:", info.messageId);

    return `Email sent successfully to ${to}`;
  } catch (error) {
    console.error("❌ Send Email Error:", error);
    return "Failed to send email";
  }
}