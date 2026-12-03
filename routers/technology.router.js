const { Router } = require("express");
const { createTechnology, getAllTechnologies, updateTechnology, deleteTechnology } = require("../controllers/technology.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate, validateParams } = require("../middlewares/validate.middleware.js");
const { createTechnologySchema, updateTechnologySchema, idParamSchema } = require("../validations/technology.validation.js");

const router = Router();

router.get("/", protect, getAllTechnologies);
router.post("/", protect, validate(createTechnologySchema), createTechnology);
router.patch("/:id", protect, validateParams(idParamSchema), validate(updateTechnologySchema), updateTechnology);
router.delete("/:id", protect, validateParams(idParamSchema), deleteTechnology);

module.exports = router;
