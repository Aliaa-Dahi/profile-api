const { fromBuffer } = require("file-type");
const { sendError } = require("../utils/response.js");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const validateImageType = async (req, res, next) => {
  if (!req.file) {
    return sendError(res, 400, "No image file provided.");
  }

  const detected = await fromBuffer(req.file.buffer);

  if (!detected || !ALLOWED_TYPES.includes(detected.mime)) {
    return sendError(res, 400, "Invalid image type. Allowed types: JPEG, PNG, WebP, GIF.");
  }

  next();
};

const validateOptionalImageType = async (req, res, next) => {
  if (!req.file) return next();

  const detected = await fromBuffer(req.file.buffer);

  if (!detected || !ALLOWED_TYPES.includes(detected.mime)) {
    return sendError(res, 400, "Invalid image type. Allowed types: JPEG, PNG, WebP, GIF.");
  }

  next();
};

module.exports = { validateImageType, validateOptionalImageType };
