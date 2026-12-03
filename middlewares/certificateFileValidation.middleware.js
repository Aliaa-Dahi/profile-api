const { fromBuffer } = require("file-type");
const { sendError } = require("../utils/response.js");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const validateCertificateFile = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  const detected = await fromBuffer(req.file.buffer);

  if (!detected || !ALLOWED_TYPES.includes(detected.mime)) {
    return sendError(res, 400, "Invalid file type. Allowed types: JPEG, PNG, WebP, PDF.");
  }

  next();
};

const requireCertificateFile = async (req, res, next) => {
  if (!req.file) {
    return sendError(res, 400, "No certificate file provided.");
  }

  const detected = await fromBuffer(req.file.buffer);

  if (!detected || !ALLOWED_TYPES.includes(detected.mime)) {
    return sendError(res, 400, "Invalid file type. Allowed types: JPEG, PNG, WebP, PDF.");
  }

  next();
};

module.exports = { validateCertificateFile, requireCertificateFile };
