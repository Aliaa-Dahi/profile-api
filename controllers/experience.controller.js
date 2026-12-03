const Experience = require("../models/experience.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const createExperience = async (req, res) => {
  const { companyName, position, startDate, endDate, isCurrent } = req.body;

  const last = await Experience.findOne({ adminId: req.admin._id }).sort({ order: -1 }).select("order");
  const nextOrder = last ? last.order + 1 : 0;

  const experience = await Experience.create({
    adminId: req.admin._id,
    companyName,
    position,
    startDate,
    endDate: isCurrent ? null : (endDate ?? null),
    isCurrent: isCurrent ?? false,
    order: nextOrder,
  });

  const result = experience.toObject();
  delete result.adminId;

  return sendSuccess(res, 201, "Experience created successfully.", { experience: result });
};

const getAllExperiences = async (req, res) => {
  const experiences = await Experience.find().sort({ order: 1, _id: 1 }).select("-adminId");

  return sendSuccess(res, 200, "Experiences retrieved successfully.", { experiences });
};

const updateExperience = async (req, res) => {
  const experience = await Experience.findOne({
    _id: req.params.id,
    adminId: req.admin._id,
  });

  if (!experience) {
    return sendError(res, 404, "Experience not found.");
  }

  const { companyName, position, startDate, endDate, isCurrent } = req.body;

  const updates = {};
  if (companyName !== undefined) updates.companyName = companyName;
  if (position !== undefined) updates.position = position;
  if (startDate !== undefined) updates.startDate = startDate;
  if (isCurrent !== undefined) updates.isCurrent = isCurrent;

  if (isCurrent === true) {
    updates.endDate = null;
  } else if (endDate !== undefined) {
    updates.endDate = endDate;
  }

  if (Object.keys(updates).length === 0) {
    const result = experience.toObject();
    delete result.adminId;
    return sendSuccess(res, 200, "Experience updated successfully.", { experience: result });
  }

  const updatedExperience = await Experience.findByIdAndUpdate(
    experience._id,
    updates,
    { new: true, runValidators: true }
  ).select("-adminId");

  return sendSuccess(res, 200, "Experience updated successfully.", { experience: updatedExperience });
};

const deleteExperience = async (req, res) => {
  const experience = await Experience.findOneAndDelete({
    _id: req.params.id,
    adminId: req.admin._id,
  });

  if (!experience) {
    return sendError(res, 404, "Experience not found.");
  }

  return sendSuccess(res, 200, "Experience deleted successfully.");
};

const reorderExperiences = async (req, res) => {
  const { ids } = req.body;

  const existing = await Experience.find({ adminId: req.admin._id }).select("_id");
  const existingIds = existing.map((e) => e._id.toString());

  if (ids.length !== existingIds.length) {
    return sendError(res, 400, "The submitted list must contain all experiences exactly once.");
  }

  const submittedSet = new Set(ids);
  const allMatch = existingIds.every((id) => submittedSet.has(id));
  if (!allMatch) {
    return sendError(res, 400, "The submitted list must contain all experiences exactly once.");
  }

  const bulkOps = ids.map((id, index) => ({
    updateOne: {
      filter: { _id: id, adminId: req.admin._id },
      update: { $set: { order: index } },
    },
  }));

  const result = await Experience.bulkWrite(bulkOps, { ordered: false });

  if (result.modifiedCount + result.matchedCount < ids.length) {
    return sendError(res, 500, "Reorder partially failed. Please try again.");
  }

  return sendSuccess(res, 200, "Experiences reordered successfully.");
};

module.exports = { createExperience, getAllExperiences, updateExperience, deleteExperience, reorderExperiences };
