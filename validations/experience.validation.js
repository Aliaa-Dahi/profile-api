const { z } = require("zod");
const { idParamSchema, reorderIdsSchema } = require("./technology.validation.js");

const createExperienceSchema = z
  .object({
    companyName: z.string().trim().min(2, "Company name must be at least 2 characters.").max(100, "Company name must be at most 100 characters."),
    position: z.string().trim().min(2, "Position must be at least 2 characters.").max(100, "Position must be at most 100 characters."),
    startDate: z.coerce.date({ error: "startDate must be a valid date." }),
    endDate: z.coerce.date({ error: "endDate must be a valid date." }).optional(),
    isCurrent: z.boolean().optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.isCurrent === true && data.endDate !== undefined) {
      ctx.addIssue({
        path: ["endDate"],
        code: z.ZodIssueCode.custom,
        message: "endDate must not be provided when isCurrent is true.",
      });
    }
    if (!data.isCurrent && data.endDate !== undefined && data.endDate <= data.startDate) {
      ctx.addIssue({
        path: ["endDate"],
        code: z.ZodIssueCode.custom,
        message: "endDate must be after startDate.",
      });
    }
  });

const updateExperienceSchema = z
  .object({
    companyName: z.string().trim().min(2, "Company name must be at least 2 characters.").max(100, "Company name must be at most 100 characters.").optional(),
    position: z.string().trim().min(2, "Position must be at least 2 characters.").max(100, "Position must be at most 100 characters.").optional(),
    startDate: z.coerce.date({ error: "startDate must be a valid date." }).optional(),
    endDate: z.coerce.date({ error: "endDate must be a valid date." }).nullable().optional(),
    isCurrent: z.boolean().optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.isCurrent === true && data.endDate) {
      ctx.addIssue({
        path: ["endDate"],
        code: z.ZodIssueCode.custom,
        message: "endDate must not be provided when isCurrent is true.",
      });
    }
    if (!data.isCurrent && data.endDate && data.startDate && data.endDate <= data.startDate) {
      ctx.addIssue({
        path: ["endDate"],
        code: z.ZodIssueCode.custom,
        message: "endDate must be after startDate.",
      });
    }
  });

module.exports = { createExperienceSchema, updateExperienceSchema, idParamSchema, reorderIdsSchema };
