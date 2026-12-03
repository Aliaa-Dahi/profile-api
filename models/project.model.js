const mongoose = require("mongoose");

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const projectSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
      validate: {
        validator: (v) => SLUG_REGEX.test(v),
        message: "Slug must match pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$",
      },
    },
    description: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length >= 1,
        message: "Description must contain at least one item.",
      },
    },
    status: {
      type: String,
      required: true,
      enum: ["Completed", "In Progress", "Archived"],
    },
    projectType: {
      type: String,
      required: true,
      enum: ["Frontend", "Backend", "FullStack"],
    },
    image: {
      type: String,
      default: null,
    },
    previewUrl: {
      type: String,
      default: null,
      maxlength: 2048,
    },
    repositoryUrls: {
      type: [String],
      default: [],
      validate: {
        validator: (v) => v.length <= 10,
        message: "repositoryUrls must contain at most 10 items.",
      },
    },
    technologies: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Technology" }],
      default: [],
    },
    tags: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tag" }],
      default: [],
    },
    previousStatus: {
      type: String,
      enum: ["Completed", "In Progress"],
      default: null,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
