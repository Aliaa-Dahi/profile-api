const { Router } = require("express");
const { createTag, getAllTags, updateTag, deleteTag } = require("../controllers/tag.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate, validateParams } = require("../middlewares/validate.middleware.js");
const { createTagSchema, updateTagSchema, idParamSchema } = require("../validations/tag.validation.js");

const router = Router();

router.get("/", protect, getAllTags);
router.post("/", protect, validate(createTagSchema), createTag);
router.patch("/:id", protect, validateParams(idParamSchema), validate(updateTagSchema), updateTag);
router.delete("/:id", protect, validateParams(idParamSchema), deleteTag);

module.exports = router;
