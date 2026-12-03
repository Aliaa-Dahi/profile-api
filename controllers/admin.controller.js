const Admin = require("../models/admin.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const ALLOWED_FIELDS = ["name", "title", "description", "email", "githubUrl", "linkedinUrl", "resumeUrl", "customLinks"];

const updateProfile = async (req, res) => {
  const updates = {};

  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    const admin = await Admin.findById(req.admin._id);
    return sendSuccess(res, 200, "Profile updated successfully.", {
      admin: formatAdmin(admin),
    });
  }

  if (updates.email !== undefined) {
    const existing = await Admin.findOne({ email: updates.email });
    if (existing && existing._id.toString() !== req.admin._id.toString()) {
      return sendError(res, 409, "This email is already in use.");
    }
  }

  let admin;
  try {
    admin = await Admin.findByIdAndUpdate(req.admin._id, updates, {
      new: true,
      runValidators: true,
    });
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 409, "This email is already in use.");
    }
    throw err;
  }

  return sendSuccess(res, 200, "Profile updated successfully.", {
    admin: formatAdmin(admin),
  });
};

const formatAdmin = (admin) => ({
  id: admin._id,
  email: admin.email,
  name: admin.name,
  title: admin.title,
  description: admin.description,
  profileImage: admin.profileImage,
  githubUrl: admin.githubUrl,
  linkedinUrl: admin.linkedinUrl,
  resumeUrl: admin.resumeUrl,
  customLinks: admin.customLinks,
});

module.exports = { updateProfile };
