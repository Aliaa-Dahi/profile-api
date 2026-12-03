const { Router } = require("express");
const { getTheme, updateTheme } = require("../controllers/theme.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { updateThemeSchema } = require("../validations/theme.validation.js");

const router = Router();

router.get("/", getTheme);
router.patch("/", protect, validate(updateThemeSchema), updateTheme);

module.exports = router;
