const { z } = require("zod");

const urlSchema = z.string().url().max(2048);

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100, "Name must be at most 100 characters.").optional(),
    title: z.string().trim().min(2, "Title must be at least 2 characters.").max(150, "Title must be at most 150 characters.").optional(),
    description: z.string().trim().min(10, "Description must be at least 10 characters.").max(2000, "Description must be at most 2000 characters.").optional(),
    email: z.string().trim().toLowerCase().email("Email must be a valid email address.").max(254, "Email must be at most 254 characters.").optional(),
    githubUrl: urlSchema.nullable().optional(),
    linkedinUrl: urlSchema.nullable().optional(),
    resumeUrl: urlSchema.nullable().optional(),
    customLinks: z
      .array(
        z.object({
          name: z.string().trim().min(1, "Link name must be at least 1 character.").max(50, "Link name must be at most 50 characters."),
          url: z.string().url("Link URL must be a valid URL.").max(2048, "Link URL must be at most 2048 characters."),
        })
      )
      .optional(),
  })
  .strict();

module.exports = { updateProfileSchema };
