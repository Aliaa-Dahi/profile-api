const { Router } = require("express");
const { globalSearch } = require("../controllers/search.controller.js");
const { validateQuery } = require("../middlewares/validate.middleware.js");
const { searchQuerySchema } = require("../validations/search.validation.js");

const router = Router();

router.get("/", validateQuery(searchQuerySchema), globalSearch);

module.exports = router;
