const { Router } = require("express");
const { updateProfile, uploadProfileImage, removeProfileImage } = require("../controllers/admin.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { validateImageType } = require("../middlewares/imageUpload.middleware.js");
const { updateProfileSchema } = require("../validations/admin.validation.js");
const upload = require("../config/multer.js");

const router = Router();

router.patch("/profile", protect, validate(updateProfileSchema), updateProfile);
router.put("/profile/image", protect, upload.single("profileImage"), validateImageType, uploadProfileImage);
router.delete("/profile/image", protect, removeProfileImage);

module.exports = router;
