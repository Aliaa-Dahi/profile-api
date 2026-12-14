const { z } = require("zod");
const { idParamSchema, reorderIdsSchema } = require("./technology.validation.js");

const createGigSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Title must be at least 2 characters.")
      .max(150, "Title must be at most 150 characters."),
    url: z
      .string()
      .url("URL must be a valid URL.")
      .max(2048, "URL must be at most 2048 characters."),
    platform: z
      .string()
      .trim()
      .max(100, "Platform must be at most 100 characters.")
      .optional(),
  })
  .strict();

const updateGigSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Title must be at least 2 characters.")
      .max(150, "Title must be at most 150 characters.")
      .optional(),
    url: z
      .string()
      .url("URL must be a valid URL.")
      .max(2048, "URL must be at most 2048 characters.")
      .optional(),
    platform: z
      .string()
      .trim()
      .max(100, "Platform must be at most 100 characters.")
      .optional(),
  })
  .strict();

module.exports = { createGigSchema, updateGigSchema, idParamSchema, reorderIdsSchema };
