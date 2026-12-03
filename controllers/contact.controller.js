const Admin = require("../models/admin.model.js");
const { createTransporter } = require("../utils/mailer.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const sendContactEmail = async (req, res) => {
  const { name, email, subject, message } = req.body;

  const admin = await Admin.findOne().select("email");
  if (!admin) {
    return sendError(res, 503, "Service unavailable.");
  }

  let transporter;
  try {
    transporter = createTransporter();
  } catch {
    return sendError(res, 503, "Email service is not configured.");
  }

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.CONTACT_FROM_EMAIL}>`,
      to: admin.email,
      replyTo: email,
      subject: subject,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <hr />
        <p>${message.replace(/\n/g, "<br>")}</p>
      `,
    });
  } catch {
    return sendError(res, 500, "Failed to send message. Please try again.");
  }

  return sendSuccess(res, 200, "Message sent successfully.");
};

module.exports = { sendContactEmail };
