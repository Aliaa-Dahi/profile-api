const { z } = require("zod");
const { idParamSchema } = require("./technology.validation.js");

const createTechCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name must be at least 1 character.")
      .max(50, "Name must be at most 50 characters."),
    order: z
      .number()
      .int("Order must be an integer.")
      .min(0, "Order must be at least 0.")
      .optional(),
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
    order: z
      .number()
      .int("Order must be an integer.")
      .min(0, "Order must be at least 0.")
      .optional(),
  })
  .strict();

module.exports = { createTechCategorySchema, updateTechCategorySchema, idParamSchema };
