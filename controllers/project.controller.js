const mongoose = require("mongoose");
const Project = require("../models/project.model.js");
const Technology = require("../models/technology.model.js");
const Tag = require("../models/tag.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");
const { uploadImage, deleteImage, extractPublicId } = require("../utils/cloudinary.js");

const createProject = async (req, res) => {
  const {
    title,
    slug,
    description,
    status,
    projectType,
    previewUrl,
    repositoryUrls,
    technologies,
    tags,
  } = req.body;

  const existingSlug = await Project.findOne({ slug });
  if (existingSlug) {
    return sendError(res, 409, "Slug is already in use.");
  }

  if (technologies && technologies.length > 0) {
    const uniqueTechIds = [...new Set(technologies)];
    const foundTechs = await Technology.find({ _id: { $in: uniqueTechIds } }).select("_id");
    if (foundTechs.length !== uniqueTechIds.length) {
      return sendError(res, 400, "Some technology IDs do not exist.");
    }
  }

  if (tags && tags.length > 0) {
    const uniqueTagIds = [...new Set(tags)];
    const foundTags = await Tag.find({ _id: { $in: uniqueTagIds } }).select("_id");
    if (foundTags.length !== uniqueTagIds.length) {
      return sendError(res, 400, "Some tag IDs do not exist.");
    }
  }

  const lastProject = await Project.findOne({ adminId: req.admin._id })
    .sort({ order: -1 })
    .select("order");
  const nextOrder = lastProject ? lastProject.order + 1 : 0;

  let project;
  try {
    project = await Project.create({
      adminId: req.admin._id,
      title,
      slug,
      description,
      status,
      projectType,
      previewUrl: previewUrl ?? null,
      repositoryUrls: repositoryUrls ? [...new Set(repositoryUrls)] : [],
      technologies: technologies
        ? [...new Set(technologies)].map((id) => new mongoose.Types.ObjectId(id))
        : [],
      tags: tags
        ? [...new Set(tags)].map((id) => new mongoose.Types.ObjectId(id))
        : [],
      order: nextOrder,
    });
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "Slug is already in use.");
    }
    throw err;
  }

  return sendSuccess(res, 201, "Project created successfully.", { project });
};

const getAllProjects = async (req, res) => {
  const projects = await Project.find({ status: { $in: ["Completed", "In Progress"] } })
    .sort({ order: 1, _id: 1 });

  return sendSuccess(res, 200, "Projects retrieved successfully.", { projects });
};

const getProjectBySlug = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    status: { $in: ["Completed", "In Progress"] },
  })
    .populate("technologies", "name catId")
    .populate("tags", "name");

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  return sendSuccess(res, 200, "Project retrieved successfully.", { project });
};

const updateProject = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    adminId: req.admin._id,
  });

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  const { slug, technologies, tags, repositoryUrls, ...rest } = req.body;

  if (slug !== undefined && slug !== project.slug) {
    const existing = await Project.findOne({ slug });
    if (existing) {
      return sendError(res, 409, "Slug is already in use.");
    }
  }

  if (technologies !== undefined && technologies.length > 0) {
    const uniqueTechIds = [...new Set(technologies)];
    const foundTechs = await Technology.find({ _id: { $in: uniqueTechIds } }).select("_id");
    if (foundTechs.length !== uniqueTechIds.length) {
      return sendError(res, 400, "Some technology IDs do not exist.");
    }
  }

  if (tags !== undefined && tags.length > 0) {
    const uniqueTagIds = [...new Set(tags)];
    const foundTags = await Tag.find({ _id: { $in: uniqueTagIds } }).select("_id");
    if (foundTags.length !== uniqueTagIds.length) {
      return sendError(res, 400, "Some tag IDs do not exist.");
    }
  }

  const updates = { ...rest };

  if (slug !== undefined) updates.slug = slug;
  if (technologies !== undefined) {
    updates.technologies = [...new Set(technologies)].map((id) => new mongoose.Types.ObjectId(id));
  }
  if (tags !== undefined) {
    updates.tags = [...new Set(tags)].map((id) => new mongoose.Types.ObjectId(id));
  }
  if (repositoryUrls !== undefined) {
    updates.repositoryUrls = [...new Set(repositoryUrls)];
  }

  let updatedProject;
  try {
    updatedProject = await Project.findByIdAndUpdate(project._id, updates, {
      new: true,
      runValidators: true,
    })
      .populate("technologies", "name catId")
      .populate("tags", "name");
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "Slug is already in use.");
    }
    throw err;
  }

  return sendSuccess(res, 200, "Project updated successfully.", { project: updatedProject });
};

const archiveProject = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    adminId: req.admin._id,
  });

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  if (project.status === "Archived") {
    return sendError(res, 400, "Project is already archived.");
  }

  project.previousStatus = project.status;
  project.status = "Archived";
  await project.save();

  await project.populate("technologies", "name catId");
  await project.populate("tags", "name");

  return sendSuccess(res, 200, "Project archived successfully.", { project });
};

const restoreProject = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    adminId: req.admin._id,
  });

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  if (project.status !== "Archived") {
    return sendError(res, 400, "Project is not archived.");
  }

  project.status = project.previousStatus;
  project.previousStatus = null;
  await project.save();

  await project.populate("technologies", "name catId");
  await project.populate("tags", "name");

  return sendSuccess(res, 200, "Project restored successfully.", { project });
};

const deleteProject = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    adminId: req.admin._id,
  });

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  if (project.image) {
    const publicId = extractPublicId(project.image);
    try {
      await deleteImage(publicId);
    } catch {
      return sendError(res, 500, "Failed to delete project image. Please try again.");
    }
  }

  await Project.findByIdAndDelete(project._id);

  return sendSuccess(res, 200, "Project deleted successfully.");
};

const uploadProjectImage = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    adminId: req.admin._id,
  });

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  const oldImageUrl = project.image;

  let uploadResult;
  try {
    uploadResult = await uploadImage(req.file.buffer, "profile-api/project-images");
  } catch {
    return sendError(res, 500, "Failed to upload image. Please try again.");
  }

  let updatedProject;
  try {
    updatedProject = await Project.findByIdAndUpdate(
      project._id,
      { image: uploadResult.secure_url },
      { new: true }
    )
      .populate("technologies", "name catId")
      .populate("tags", "name");
  } catch {
    await deleteImage(uploadResult.public_id).catch(() => {});
    return sendError(res, 500, "Failed to save image. Please try again.");
  }

  if (oldImageUrl) {
    const oldPublicId = extractPublicId(oldImageUrl);
    await deleteImage(oldPublicId).catch(() => {});
  }

  return sendSuccess(res, 200, "Project image uploaded successfully.", { project: updatedProject });
};

const removeProjectImage = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    adminId: req.admin._id,
  });

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  if (!project.image) {
    return sendError(res, 400, "No project image to remove.");
  }

  const publicId = extractPublicId(project.image);

  try {
    await deleteImage(publicId);
  } catch {
    return sendError(res, 500, "Failed to delete image from storage. Please try again.");
  }

  const updatedProject = await Project.findByIdAndUpdate(
    project._id,
    { image: null },
    { new: true }
  )
    .populate("technologies", "name catId")
    .populate("tags", "name");

  return sendSuccess(res, 200, "Project image removed successfully.", { project: updatedProject });
};

const reorderProjects = async (req, res) => {
  const { slugs } = req.body;

  const allAdminProjects = await Project.find({ adminId: req.admin._id }).select("slug");
  const allAdminSlugs = allAdminProjects.map((p) => p.slug);

  if (slugs.length !== allAdminSlugs.length) {
    return sendError(res, 400, "The submitted list must contain all projects exactly once.");
  }

  const allAdminSlugSet = new Set(allAdminSlugs);
  const allMatch = slugs.every((s) => allAdminSlugSet.has(s));
  if (!allMatch) {
    return sendError(res, 400, "The submitted list must contain all projects exactly once.");
  }

  const slugToId = {};
  for (const p of allAdminProjects) {
    slugToId[p.slug] = p._id;
  }

  const bulkOps = slugs.map((slug, index) => ({
    updateOne: {
      filter: { _id: slugToId[slug] },
      update: { $set: { order: index } },
    },
  }));

  await Project.bulkWrite(bulkOps);

  return sendSuccess(res, 200, "Projects reordered successfully.");
};

const reorderDescriptionItems = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    adminId: req.admin._id,
  });

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  const { description } = req.body;

  if (!Array.isArray(description) || description.length !== project.description.length) {
    return sendError(res, 400, "The submitted description must contain all existing items exactly once.");
  }

  const existingCounts = {};
  for (const item of project.description) {
    existingCounts[item] = (existingCounts[item] || 0) + 1;
  }

  const submittedCounts = {};
  for (const item of description) {
    submittedCounts[item] = (submittedCounts[item] || 0) + 1;
  }

  const existing = Object.entries(existingCounts);
  const isValid = existing.every(([item, count]) => submittedCounts[item] === count);

  if (!isValid) {
    return sendError(res, 400, "The submitted description must contain all existing items exactly once.");
  }

  const updatedProject = await Project.findByIdAndUpdate(
    project._id,
    { description },
    { new: true, runValidators: true }
  )
    .populate("technologies", "name catId")
    .populate("tags", "name");

  return sendSuccess(res, 200, "Description reordered successfully.", { project: updatedProject });
};

module.exports = { createProject, getAllProjects, getProjectBySlug, updateProject, archiveProject, restoreProject, deleteProject, uploadProjectImage, removeProjectImage, reorderProjects, reorderDescriptionItems };
