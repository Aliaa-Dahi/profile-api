const mongoose = require("mongoose");
const Project = require("../models/project.model.js");
const Technology = require("../models/technology.model.js");
const Tag = require("../models/tag.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");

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
  const projects = await Project.find({ status: { $ne: "Archived" } });

  return sendSuccess(res, 200, "Projects retrieved successfully.", { projects });
};

const getProjectBySlug = async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    status: { $ne: "Archived" },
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
  const project = await Project.findOneAndDelete({
    slug: req.params.slug,
    adminId: req.admin._id,
  });

  if (!project) {
    return sendError(res, 404, "Project not found.");
  }

  return sendSuccess(res, 200, "Project deleted successfully.");
};

module.exports = { createProject, getAllProjects, getProjectBySlug, updateProject, archiveProject, restoreProject, deleteProject };
