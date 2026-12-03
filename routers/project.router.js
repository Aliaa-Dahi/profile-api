const { Router } = require("express");
const {
  createProject,
  getAllProjects,
  getProjectBySlug,
  updateProject,
  archiveProject,
  restoreProject,
  deleteProject,
  uploadProjectImage,
  removeProjectImage,
  reorderProjects,
  reorderDescriptionItems,
} = require("../controllers/project.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate, validateParams } = require("../middlewares/validate.middleware.js");
const { validateImageType } = require("../middlewares/imageUpload.middleware.js");
const { createProjectSchema, updateProjectSchema, slugParamSchema, reorderProjectsSchema } = require("../validations/project.validation.js");
const upload = require("../config/multer.js");

const router = Router();

router.get("/", getAllProjects);
router.post("/", protect, validate(createProjectSchema), createProject);
router.put("/reorder", protect, validate(reorderProjectsSchema), reorderProjects);
router.get("/:slug", validateParams(slugParamSchema), getProjectBySlug);
router.put("/:slug/image", protect, validateParams(slugParamSchema), upload.single("projectImage"), validateImageType, uploadProjectImage);
router.put("/:slug/description/reorder", protect, validateParams(slugParamSchema), reorderDescriptionItems);
router.patch("/:slug", protect, validateParams(slugParamSchema), validate(updateProjectSchema), updateProject);
router.patch("/:slug/archive", protect, validateParams(slugParamSchema), archiveProject);
router.patch("/:slug/restore", protect, validateParams(slugParamSchema), restoreProject);
router.delete("/:slug/image", protect, validateParams(slugParamSchema), removeProjectImage);
router.delete("/:slug", protect, validateParams(slugParamSchema), deleteProject);

module.exports = router;
