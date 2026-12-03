const { z } = require("zod");

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Must be a valid ID.");

const idParamSchema = z.object({
  id: objectIdSchema,
});

const createTechnologySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name must be at least 1 character.")
      .max(50, "Name must be at most 50 characters."),
    catId: objectIdSchema,
  })
  .strict();

const updateTechnologySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name must be at least 1 character.")
      .max(50, "Name must be at most 50 characters.")
      .optional(),
    catId: objectIdSchema.optional(),
  })
  .strict();

module.exports = { createTechnologySchema, updateTechnologySchema, idParamSchema };
