const { Router } = require("express");
const { createProject, getAllProjects, getProjectBySlug, updateProject } = require("../controllers/project.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate, validateParams } = require("../middlewares/validate.middleware.js");
const { createProjectSchema, updateProjectSchema, slugParamSchema } = require("../validations/project.validation.js");

const router = Router();

router.get("/", getAllProjects);
router.get("/:slug", validateParams(slugParamSchema), getProjectBySlug);
router.post("/", protect, validate(createProjectSchema), createProject);
router.patch("/:slug", protect, validateParams(slugParamSchema), validate(updateProjectSchema), updateProject);

module.exports = router;
