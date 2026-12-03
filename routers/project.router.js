const { Router } = require("express");
const { createProject } = require("../controllers/project.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate } = require("../middlewares/validate.middleware.js");
const { createProjectSchema } = require("../validations/project.validation.js");

const router = Router();

router.post("/", protect, validate(createProjectSchema), createProject);

module.exports = router;
