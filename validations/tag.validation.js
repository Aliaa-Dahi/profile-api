const { z } = require("zod");
const { idParamSchema } = require("./technology.validation.js");

const createTagSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name must be at least 1 character.")
      .max(50, "Name must be at most 50 characters."),
  })
  .strict();

const updateTagSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name must be at least 1 character.")
      .max(50, "Name must be at most 50 characters.")
      .optional(),
  })
  .strict();

module.exports = { createTagSchema, updateTagSchema, idParamSchema };
