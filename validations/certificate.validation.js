const { z } = require("zod");
const { idParamSchema, reorderIdsSchema } = require("./technology.validation.js");

const createCertificateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Title must be at least 2 characters.")
      .max(150, "Title must be at most 150 characters."),
  })
  .strict();

const updateCertificateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Title must be at least 2 characters.")
      .max(150, "Title must be at most 150 characters.")
      .optional(),
  })
  .strict();

module.exports = { createCertificateSchema, updateCertificateSchema, idParamSchema, reorderIdsSchema };
