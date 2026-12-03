const { Router } = require("express");
const { createExperience, getAllExperiences, updateExperience, deleteExperience } = require("../controllers/experience.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate, validateParams } = require("../middlewares/validate.middleware.js");
const { createExperienceSchema, updateExperienceSchema, idParamSchema } = require("../validations/experience.validation.js");

const router = Router();

router.get("/", getAllExperiences);
router.post("/", protect, validate(createExperienceSchema), createExperience);
router.patch("/:id", protect, validateParams(idParamSchema), validate(updateExperienceSchema), updateExperience);
router.delete("/:id", protect, validateParams(idParamSchema), deleteExperience);

module.exports = router;
