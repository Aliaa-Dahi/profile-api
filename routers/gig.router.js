const { Router } = require("express");
const { createGig, getAllGigs, updateGig, deleteGig, reorderGigs } = require("../controllers/gig.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate, validateParams } = require("../middlewares/validate.middleware.js");
const { validateOptionalImageType } = require("../middlewares/imageUpload.middleware.js");
const { createGigSchema, updateGigSchema, idParamSchema, reorderIdsSchema } = require("../validations/gig.validation.js");
const upload = require("../config/multer.js");

const router = Router();

router.get("/", getAllGigs);
router.post("/", protect, upload.single("gigImage"), validateOptionalImageType, validate(createGigSchema), createGig);
router.put("/reorder", protect, validate(reorderIdsSchema), reorderGigs);
router.patch("/:id", protect, validateParams(idParamSchema), upload.single("gigImage"), validateOptionalImageType, validate(updateGigSchema), updateGig);
router.delete("/:id", protect, validateParams(idParamSchema), deleteGig);

module.exports = router;
