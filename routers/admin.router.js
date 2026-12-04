const { Router } = require("express");
const { updateProfile, uploadProfileImage, removeProfileImage, uploadResume, removeResume, getPublicProfile } = require("../controllers/admin.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { validateImageType } = require("../middlewares/imageUpload.middleware.js");
const { requireCertificateFile } = require("../middlewares/certificateFileValidation.middleware.js");
const { updateProfileSchema } = require("../validations/admin.validation.js");
const upload = require("../config/multer.js");
const certificateUpload = require("../config/certificateUpload.js");

const router = Router();

router.get("/profile", getPublicProfile);
router.patch("/profile", protect, validate(updateProfileSchema), updateProfile);
router.put("/profile/image", protect, upload.single("profileImage"), validateImageType, uploadProfileImage);
router.delete("/profile/image", protect, removeProfileImage);
router.put("/profile/resume", protect, certificateUpload.single("resume"), requireCertificateFile, uploadResume);
router.delete("/profile/resume", protect, removeResume);

module.exports = router;
