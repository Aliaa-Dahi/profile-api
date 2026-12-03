const TechCategory = require("../models/techCategory.model.js");
const Technology = require("../models/technology.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const createTechCategory = async (req, res) => {
  const { name } = req.body;

  const last = await TechCategory.findOne().sort({ order: -1 }).select("order");
  const nextOrder = last ? last.order + 1 : 0;

  let category;
  try {
    category = await TechCategory.create({ name, order: nextOrder });
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "A category with this name already exists.");
    }
    throw err;
  }

  return sendSuccess(res, 201, "Tech category created successfully.", { category });
};

const getAllTechCategories = async (req, res) => {
  const categories = await TechCategory.find().sort({ order: 1, _id: 1 });

  return sendSuccess(res, 200, "Tech categories retrieved successfully.", { categories });
};

const updateTechCategory = async (req, res) => {
  const category = await TechCategory.findById(req.params.id);

  if (!category) {
    return sendError(res, 404, "Tech category not found.");
  }

  const { name } = req.body;

  if (name === undefined) {
    return sendSuccess(res, 200, "Tech category updated successfully.", { category });
  }

  let updatedCategory;
  try {
    updatedCategory = await TechCategory.findByIdAndUpdate(
      category._id,
      { name },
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

  await Technology.updateMany({ catId: category._id }, { $set: { catId: null } });
  await TechCategory.findByIdAndDelete(category._id);

  return sendSuccess(res, 200, "Tech category deleted successfully.");
};

const reorderTechCategories = async (req, res) => {
  const { ids } = req.body;

  const existing = await TechCategory.find().select("_id");
  const existingIds = existing.map((c) => c._id.toString());

  if (ids.length !== existingIds.length) {
    return sendError(res, 400, "The submitted list must contain all tech categories exactly once.");
  }

  const submittedSet = new Set(ids);
  const allMatch = existingIds.every((id) => submittedSet.has(id));
  if (!allMatch) {
    return sendError(res, 400, "The submitted list must contain all tech categories exactly once.");
  }

  const bulkOps = ids.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { order: index } },
    },
  }));

  const result = await TechCategory.bulkWrite(bulkOps, { ordered: false });

  if (result.modifiedCount + result.matchedCount < ids.length) {
    return sendError(res, 500, "Reorder partially failed. Please try again.");
  }

  return sendSuccess(res, 200, "Tech categories reordered successfully.");
};

module.exports = { createTechCategory, getAllTechCategories, updateTechCategory, deleteTechCategory, reorderTechCategories };
