const { z } = require("zod");

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Must be a valid ID.");

const idParamSchema = z.object({
  id: objectIdSchema,
});

const reorderIdsSchema = z
  .object({
    ids: z
      .array(objectIdSchema)
      .min(1, "ids must contain at least one item."),
  })
  .strict()
  .superRefine((data, ctx) => {
    const unique = new Set(data.ids);
    if (unique.size !== data.ids.length) {
      ctx.addIssue({
        path: ["ids"],
        code: z.ZodIssueCode.custom,
        message: "ids must not contain duplicates.",
      });
    }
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

module.exports = { createTechnologySchema, updateTechnologySchema, idParamSchema, reorderIdsSchema };
