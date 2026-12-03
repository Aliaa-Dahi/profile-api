const mongoose = require("mongoose");
const Technology = require("../models/technology.model.js");
const TechCategory = require("../models/techCategory.model.js");
const Project = require("../models/project.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const createTechnology = async (req, res) => {
  const { name, catId } = req.body;

  const category = await TechCategory.findById(catId);
  if (!category) {
    return sendError(res, 404, "Category not found.");
  }

  let technology;
  try {
    technology = await Technology.create({
      name,
      catId,
      adminId: req.admin._id,
    });
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "A technology with this name already exists.");
    }
    throw err;
  }

  await technology.populate("catId", "name order");

  return sendSuccess(res, 201, "Technology created successfully.", { technology });
};

const getAllTechnologies = async (req, res) => {
  const technologies = await Technology.find({ adminId: req.admin._id }).populate("catId", "name order");

  return sendSuccess(res, 200, "Technologies retrieved successfully.", { technologies });
};

const updateTechnology = async (req, res) => {
  const technology = await Technology.findOne({
    _id: req.params.id,
    adminId: req.admin._id,
  });

  if (!technology) {
    return sendError(res, 404, "Technology not found.");
  }

  const { name, catId } = req.body;

  if (catId !== undefined) {
    const category = await TechCategory.findById(catId);
    if (!category) {
      return sendError(res, 404, "Category not found.");
    }
  }

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (catId !== undefined) updates.catId = catId;

  if (Object.keys(updates).length === 0) {
    await technology.populate("catId", "name order");
    return sendSuccess(res, 200, "Technology updated successfully.", { technology });
  }

  let updatedTechnology;
  try {
    updatedTechnology = await Technology.findByIdAndUpdate(
      technology._id,
      updates,
      { new: true, runValidators: true }
    ).populate("catId", "name order");
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "A technology with this name already exists.");
    }
    throw err;
  }

  return sendSuccess(res, 200, "Technology updated successfully.", { technology: updatedTechnology });
};

const deleteTechnology = async (req, res) => {
  const technology = await Technology.findOneAndDelete({
    _id: req.params.id,
    adminId: req.admin._id,
  });

  if (!technology) {
    return sendError(res, 404, "Technology not found.");
  }

  await Project.updateMany(
    { technologies: technology._id },
    { $pull: { technologies: technology._id } }
  );

  return sendSuccess(res, 200, "Technology deleted successfully.");
};

module.exports = { createTechnology, getAllTechnologies, updateTechnology, deleteTechnology };
