const { z } = require("zod");

const hexColor = z
  .string()
  .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Must be a valid HEX color.");

const colorGroupSchema = z.object({
  backgroundColor: hexColor.optional(),
  buttonColor1: hexColor.optional(),
  buttonColor2: hexColor.optional(),
  textColor: hexColor.optional(),
});

const updateThemeSchema = z
  .object({
    light: colorGroupSchema.optional(),
    dark: colorGroupSchema.optional(),
  })
  .strict();

module.exports = { updateThemeSchema };
