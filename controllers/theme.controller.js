const Theme = require("../models/theme.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const COLOR_FIELDS = ["backgroundColor", "buttonColor1", "buttonColor2", "textColor"];
const GROUPS = ["light", "dark"];

const getTheme = async (req, res) => {
  const theme = await Theme.findOne().select("-adminId");

  if (!theme) {
    return sendError(res, 404, "Theme not found.");
  }

  return sendSuccess(res, 200, "Theme retrieved successfully.", { theme });
};

const updateTheme = async (req, res) => {
  const { light, dark } = req.body;

  if (!light && !dark) {
    return sendError(res, 400, "No updates provided.");
  }

  const existing = await Theme.findOne({ adminId: req.admin._id });

  if (!existing) {
    const missingErrors = [];

    for (const group of GROUPS) {
      const groupData = req.body[group];
      for (const field of COLOR_FIELDS) {
        if (!groupData || groupData[field] === undefined) {
          missingErrors.push({
            field: `${group}.${field}`,
            message: `${group}.${field} is required when creating the theme.`,
          });
        }
      }
    }

    if (missingErrors.length > 0) {
      return sendError(res, 400, "Validation failed.", { errors: missingErrors });
    }
  }

  const updates = {};

  if (light) {
    for (const field of COLOR_FIELDS) {
      if (light[field] !== undefined) {
        updates[`light.${field}`] = light[field];
      }
    }
  }

  if (dark) {
    for (const field of COLOR_FIELDS) {
      if (dark[field] !== undefined) {
        updates[`dark.${field}`] = dark[field];
      }
    }
  }

  const theme = await Theme.findOneAndUpdate(
    { adminId: req.admin._id },
    { $set: updates },
    { new: true, runValidators: true, upsert: true, setDefaultsOnInsert: true }
  ).select("-adminId");

  return sendSuccess(res, 200, "Theme updated successfully.", { theme });
};

module.exports = { getTheme, updateTheme };
