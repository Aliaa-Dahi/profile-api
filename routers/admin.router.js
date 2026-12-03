const { Router } = require("express");
const { updateProfile } = require("../controllers/admin.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { updateProfileSchema } = require("../validations/admin.validation.js");

const router = Router();

router.patch("/profile", protect, validate(updateProfileSchema), updateProfile);

module.exports = router;
