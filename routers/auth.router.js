const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const { login, logout, logoutAll, changePassword, getMe } = require("../controllers/auth.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many login attempts. Please try again later.", data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();

router.post("/login", loginLimiter, login);
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);
router.post("/logout-all", protect, logoutAll);
router.put("/change-password", protect, changePassword);

module.exports = router;
