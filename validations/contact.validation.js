const { z } = require("zod");

const CRLF_REGEX = /[\r\n]/;

const contactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required.")
      .max(100, "Name must be at most 100 characters."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Email must be a valid email address.")
      .max(254, "Email must be at most 254 characters."),
    subject: z
      .string()
      .trim()
      .min(1, "Subject is required.")
      .max(200, "Subject must be at most 200 characters.")
      .refine((val) => !CRLF_REGEX.test(val), "Subject must not contain line breaks."),
    message: z
      .string()
      .trim()
      .min(1, "Message is required.")
      .max(5000, "Message must be at most 5000 characters."),
  })
  .strict();

module.exports = { contactSchema };
