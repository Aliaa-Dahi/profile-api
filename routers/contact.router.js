const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const { sendContactEmail } = require("../controllers/contact.controller.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { contactSchema } = require("../validations/contact.validation.js");

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again later.", data: null },
});

const router = Router();

router.post("/", contactLimiter, validate(contactSchema), sendContactEmail);

module.exports = router;
