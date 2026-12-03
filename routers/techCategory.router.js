const { Router } = require("express");
const { createTechCategory, getAllTechCategories, updateTechCategory, deleteTechCategory } = require("../controllers/techCategory.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate, validateParams } = require("../middlewares/validate.middleware.js");
const { createTechCategorySchema, updateTechCategorySchema, idParamSchema } = require("../validations/techCategory.validation.js");

const router = Router();

router.get("/", protect, getAllTechCategories);
router.post("/", protect, validate(createTechCategorySchema), createTechCategory);
router.patch("/:id", protect, validateParams(idParamSchema), validate(updateTechCategorySchema), updateTechCategory);
router.delete("/:id", protect, validateParams(idParamSchema), deleteTechCategory);

module.exports = router;
