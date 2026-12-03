const { z } = require("zod");
const { idParamSchema, reorderIdsSchema } = require("./technology.validation.js");

const createTechCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name must be at least 1 character.")
      .max(50, "Name must be at most 50 characters."),
  })
  .strict();

const updateTechCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name must be at least 1 character.")
      .max(50, "Name must be at most 50 characters.")
      .optional(),
  })
  .strict();

module.exports = { createTechCategorySchema, updateTechCategorySchema, idParamSchema, reorderIdsSchema };
