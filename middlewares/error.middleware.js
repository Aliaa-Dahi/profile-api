const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File too large. Maximum allowed size is 5MB."
        : err.message;
    return res.status(400).json({ success: false, message, data: null });
  }

  if (
    err.message === "Only image files are allowed." ||
    err.message === "Only JPEG, PNG, WebP, and PDF files are allowed."
  ) {
    return res.status(400).json({ success: false, message: err.message, data: null });
  }

  const isDev = process.env.NODE_ENV !== "production";
  const message = isDev ? err.message : "An unexpected error occurred.";
  return res.status(500).json({ success: false, message, data: null });
};

module.exports = { errorHandler };
