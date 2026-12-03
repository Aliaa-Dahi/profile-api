const { z } = require("zod");

const searchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(1, "Search query must be at least 1 character.")
    .max(100, "Search query must be at most 100 characters."),
});

module.exports = { searchQuerySchema };
