const TechCategory = require("../models/techCategory.model.js");
const Technology = require("../models/technology.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const createTechCategory = async (req, res) => {
  const { name, order } = req.body;

  let category;
  try {
    category = await TechCategory.create({
      name,
      order: order ?? 0,
    });
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "A category with this name already exists.");
    }
    throw err;
  }

  return sendSuccess(res, 201, "Tech category created successfully.", { category });
};

const getAllTechCategories = async (req, res) => {
  const categories = await TechCategory.find().sort({ order: 1 });

  return sendSuccess(res, 200, "Tech categories retrieved successfully.", { categories });
};

const updateTechCategory = async (req, res) => {
  const category = await TechCategory.findById(req.params.id);

  if (!category) {
    return sendError(res, 404, "Tech category not found.");
  }

  const { name, order } = req.body;

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (order !== undefined) updates.order = order;

  if (Object.keys(updates).length === 0) {
    return sendSuccess(res, 200, "Tech category updated successfully.", { category });
  }

  let updatedCategory;
  try {
    updatedCategory = await TechCategory.findByIdAndUpdate(
      category._id,
      updates,
      { new: true, runValidators: true }
    );
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "A category with this name already exists.");
    }
    throw err;
  }

  return sendSuccess(res, 200, "Tech category updated successfully.", { category: updatedCategory });
};

const deleteTechCategory = async (req, res) => {
  const category = await TechCategory.findById(req.params.id);

  if (!category) {
    return sendError(res, 404, "Tech category not found.");
  }

  const assignedCount = await Technology.countDocuments({ catId: category._id });
  if (assignedCount > 0) {
    return sendError(res, 409, "Cannot delete category: technologies are still assigned to it.");
  }

  await TechCategory.findByIdAndDelete(category._id);

  return sendSuccess(res, 200, "Tech category deleted successfully.");
};

module.exports = { createTechCategory, getAllTechCategories, updateTechCategory, deleteTechCategory };
