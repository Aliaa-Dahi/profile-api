const Admin = require("../models/admin.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");
const { uploadImage, uploadFile, deleteImage, extractPublicId } = require("../utils/cloudinary.js");

const ALLOWED_FIELDS = ["name", "title", "description", "email", "githubUrl", "linkedinUrl", "customLinks"];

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

const uploadProfileImage = async (req, res) => {
  const currentAdmin = await Admin.findById(req.admin._id);
  const oldImageUrl = currentAdmin.profileImage;

  let uploadResult;
  try {
    uploadResult = await uploadImage(req.file.buffer, "profile-api/profile-images");
  } catch {
    return sendError(res, 500, "Failed to upload image. Please try again.");
  }

  let admin;
  try {
    admin = await Admin.findByIdAndUpdate(
      req.admin._id,
      { profileImage: uploadResult.secure_url },
      { new: true, runValidators: true }
    );
  } catch {
    await deleteImage(uploadResult.public_id).catch(() => {});
    return sendError(res, 500, "Failed to save image. Please try again.");
  }

  if (oldImageUrl) {
    const oldPublicId = extractPublicId(oldImageUrl);
    await deleteImage(oldPublicId).catch(() => {});
  }

  return sendSuccess(res, 200, "Profile image uploaded successfully.", {
    admin: formatAdmin(admin),
  });
};

const removeProfileImage = async (req, res) => {
  const currentAdmin = await Admin.findById(req.admin._id);

  if (!currentAdmin.profileImage) {
    return sendError(res, 400, "No profile image to remove.");
  }

  const publicId = extractPublicId(currentAdmin.profileImage);

  try {
    await deleteImage(publicId);
  } catch {
    return sendError(res, 500, "Failed to delete image from storage. Please try again.");
  }

  const admin = await Admin.findByIdAndUpdate(
    req.admin._id,
    { profileImage: null },
    { new: true }
  );

  return sendSuccess(res, 200, "Profile image removed successfully.", {
    admin: formatAdmin(admin),
  });
};

const uploadResume = async (req, res) => {
  const currentAdmin = await Admin.findById(req.admin._id);
  const oldPublicId = currentAdmin.resumePublicId;

  let uploadResult;
  try {
    uploadResult = await uploadFile(req.file.buffer, "profile-api/resumes");
  } catch {
    return sendError(res, 500, "Failed to upload resume. Please try again.");
  }

  let admin;
  try {
    admin = await Admin.findByIdAndUpdate(
      req.admin._id,
      { resumeUrl: uploadResult.secure_url, resumePublicId: uploadResult.public_id },
      { new: true }
    );
  } catch {
    await deleteImage(uploadResult.public_id).catch(() => {});
    return sendError(res, 500, "Failed to save resume. Please try again.");
  }

  if (oldPublicId) {
    await deleteImage(oldPublicId).catch(() => {});
  }

  return sendSuccess(res, 200, "Resume uploaded successfully.", {
    admin: formatAdmin(admin),
  });
};

const removeResume = async (req, res) => {
  const currentAdmin = await Admin.findById(req.admin._id);

  if (!currentAdmin.resumeUrl) {
    return sendError(res, 400, "No resume to remove.");
  }

  try {
    await deleteImage(currentAdmin.resumePublicId);
  } catch {
    return sendError(res, 500, "Failed to delete resume from storage. Please try again.");
  }

  const admin = await Admin.findByIdAndUpdate(
    req.admin._id,
    { resumeUrl: null, resumePublicId: null },
    { new: true }
  );

  return sendSuccess(res, 200, "Resume removed successfully.", {
    admin: formatAdmin(admin),
  });
};

const getPublicProfile = async (req, res) => {
  const admin = await Admin.findOne().select(
    "name title description profileImage githubUrl linkedinUrl resumeUrl customLinks"
  );

  if (!admin) {
    return sendError(res, 404, "Profile not found.");
  }

  return sendSuccess(res, 200, "Profile retrieved successfully.", { admin });
};

module.exports = { updateProfile, uploadProfileImage, removeProfileImage, uploadResume, removeResume, getPublicProfile };
