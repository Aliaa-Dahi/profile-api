const { z } = require("zod");

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Must be a valid ID.");

const slugParamSchema = z.object({
  slug: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Invalid slug format."
    ),
});

const createProjectSchema = z
  .object({
    title: z.string().trim().min(2, "Title must be at least 2 characters.").max(100, "Title must be at most 100 characters."),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Slug must be at least 2 characters.")
      .max(120, "Slug must be at most 120 characters.")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must only contain lowercase letters, numbers, and hyphens, and must not start or end with a hyphen."
      ),
    description: z
      .array(
        z.string().min(1, "Each description item must be at least 1 character.").max(1000, "Each description item must be at most 1000 characters.")
      )
      .min(1, "Description must contain at least one item."),
    status: z.enum(["Completed", "In Progress", "Archived"], {
      error: "Status must be one of: Completed, In Progress, Archived.",
    }),
    projectType: z.enum(["Frontend", "Backend", "FullStack"], {
      error: "Project type must be one of: Frontend, Backend, FullStack.",
    }),
    previewUrl: z.string().url("Preview URL must be a valid URL.").max(2048).optional(),
    repositoryUrls: z
      .array(z.string().url("Each repository URL must be a valid URL.").max(2048))
      .max(10, "Repository URLs must contain at most 10 items.")
      .optional(),
    technologies: z.array(objectIdSchema).optional(),
    tags: z.array(objectIdSchema).optional(),
  })
  .strict();

const updateProjectSchema = z
  .object({
    title: z.string().trim().min(2, "Title must be at least 2 characters.").max(100, "Title must be at most 100 characters.").optional(),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Slug must be at least 2 characters.")
      .max(120, "Slug must be at most 120 characters.")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must only contain lowercase letters, numbers, and hyphens, and must not start or end with a hyphen."
      )
      .optional(),
    description: z
      .array(
        z.string().min(1, "Each description item must be at least 1 character.").max(1000, "Each description item must be at most 1000 characters.")
      )
      .min(1, "Description must contain at least one item.")
      .optional(),
    status: z.enum(["Completed", "In Progress", "Archived"], {
      error: "Status must be one of: Completed, In Progress, Archived.",
    }).optional(),
    projectType: z.enum(["Frontend", "Backend", "FullStack"], {
      error: "Project type must be one of: Frontend, Backend, FullStack.",
    }).optional(),
    previewUrl: z.string().url("Preview URL must be a valid URL.").max(2048).nullable().optional(),
    repositoryUrls: z
      .array(z.string().url("Each repository URL must be a valid URL.").max(2048))
      .max(10, "Repository URLs must contain at most 10 items.")
      .optional(),
    technologies: z.array(objectIdSchema).optional(),
    tags: z.array(objectIdSchema).optional(),
  })
  .strict();

const reorderProjectsSchema = z
  .object({
    slugs: z
      .array(
        z
          .string()
          .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            "Each slug must be a valid project slug."
          )
      )
      .min(1, "slugs must contain at least one item."),
  })
  .strict()
  .superRefine((data, ctx) => {
    const unique = new Set(data.slugs);
    if (unique.size !== data.slugs.length) {
      ctx.addIssue({
        path: ["slugs"],
        code: z.ZodIssueCode.custom,
        message: "slugs must not contain duplicates.",
      });
    }
  });

module.exports = { createProjectSchema, updateProjectSchema, slugParamSchema, reorderProjectsSchema };
