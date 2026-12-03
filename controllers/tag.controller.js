const Tag = require("../models/tag.model.js");
const Project = require("../models/project.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const createTag = async (req, res) => {
  const { name } = req.body;

  let tag;
  try {
    tag = await Tag.create({ name });
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "A tag with this name already exists.");
    }
    throw err;
  }

  return sendSuccess(res, 201, "Tag created successfully.", { tag });
};

const getAllTags = async (req, res) => {
  const tags = await Tag.find();

  return sendSuccess(res, 200, "Tags retrieved successfully.", { tags });
};

const updateTag = async (req, res) => {
  const tag = await Tag.findById(req.params.id);

  if (!tag) {
    return sendError(res, 404, "Tag not found.");
  }

  const { name } = req.body;

  if (name === undefined) {
    return sendSuccess(res, 200, "Tag updated successfully.", { tag });
  }

  let updatedTag;
  try {
    updatedTag = await Tag.findByIdAndUpdate(
      tag._id,
      { name },
      { new: true, runValidators: true }
    );
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "A tag with this name already exists.");
    }
    throw err;
  }

  return sendSuccess(res, 200, "Tag updated successfully.", { tag: updatedTag });
};

const deleteTag = async (req, res) => {
  const tag = await Tag.findByIdAndDelete(req.params.id);

  if (!tag) {
    return sendError(res, 404, "Tag not found.");
  }

  await Project.updateMany({ tags: tag._id }, { $pull: { tags: tag._id } });

  return sendSuccess(res, 200, "Tag deleted successfully.");
};

module.exports = { createTag, getAllTags, updateTag, deleteTag };
