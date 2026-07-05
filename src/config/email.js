const nodemailer = require("nodemailer");
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST, // smtp.gmail.com
  port: parseInt(process.env.SMTP_PORT), // 465
  secure: process.env.SMTP_SECURE === "true", // true
  auth: {
    user: process.env.SMTP_USER, // Matches seljakorat2000@gmail.com
    pass: process.env.SMTP_PASS, // Matches your app password
  },
});

// Verify connection
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ SMTP connection failed:", error);
  } else {
    console.log("✅ Gmail SMTP server ready to send emails");
  }
});

module.exports = transporter;