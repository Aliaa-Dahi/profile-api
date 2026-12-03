const { Router } = require("express");
const { login, logout, logoutAll, changePassword, getMe } = require("../controllers/auth.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");

const router = Router();

router.post("/login", login);
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);
router.post("/logout-all", protect, logoutAll);
router.put("/change-password", protect, changePassword);

module.exports = router;
