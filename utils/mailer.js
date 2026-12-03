const nodemailer = require("nodemailer");

const createTransporter = () => {
  const { RESEND_SMTP_HOST, RESEND_SMTP_PORT, RESEND_SMTP_USER, RESEND_SMTP_PASS } = process.env;

  if (!RESEND_SMTP_HOST || !RESEND_SMTP_PORT || !RESEND_SMTP_USER || !RESEND_SMTP_PASS) {
    throw new Error("Missing SMTP environment variables. Configure RESEND_SMTP_HOST, RESEND_SMTP_PORT, RESEND_SMTP_USER, and RESEND_SMTP_PASS.");
  }

  return nodemailer.createTransport({
    host: RESEND_SMTP_HOST,
    port: Number(RESEND_SMTP_PORT),
    secure: true,
    auth: {
      user: RESEND_SMTP_USER,
      pass: RESEND_SMTP_PASS,
    },
  });
};

module.exports = { createTransporter };
