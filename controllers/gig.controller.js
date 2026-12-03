const Gig = require("../models/gig.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");
const { uploadImage, deleteImage } = require("../utils/cloudinary.js");

const formatGig = (gig) => ({
  _id: gig._id,
  title: gig.title,
  url: gig.url,
  image: gig.image,
  order: gig.order,
  createdAt: gig.createdAt,
  updatedAt: gig.updatedAt,
});

const createGig = async (req, res) => {
  const { title, url } = req.body;

  let imageUrl = null;
  let imagePublicId = null;

  if (req.file) {
    let uploadResult;
    try {
      uploadResult = await uploadImage(req.file.buffer, "profile-api/gig-images");
    } catch {
      return sendError(res, 500, "Failed to upload image. Please try again.");
    }
    imageUrl = uploadResult.secure_url;
    imagePublicId = uploadResult.public_id;
  }

  let gig;
  try {
    gig = await Gig.create({
      adminId: req.admin._id,
      title,
      url,
      image: imageUrl,
      publicId: imagePublicId,
      order: 0,
    });
  } catch {
    if (imagePublicId) {
      await deleteImage(imagePublicId).catch(() => {});
    }
    return sendError(res, 500, "Failed to save gig. Please try again.");
  }

  return sendSuccess(res, 201, "Gig created successfully.", { gig: formatGig(gig) });
};

const getAllGigs = async (req, res) => {
  const gigs = await Gig.find().sort({ order: 1 }).select("-adminId -publicId");

  return sendSuccess(res, 200, "Gigs retrieved successfully.", { gigs });
};

const updateGig = async (req, res) => {
  const gig = await Gig.findOne({
    _id: req.params.id,
    adminId: req.admin._id,
  });

  if (!gig) {
    return sendError(res, 404, "Gig not found.");
  }

  const { title, url } = req.body;
  const hasTextUpdate = title !== undefined || url !== undefined;
  const hasFileUpdate = !!req.file;

  if (!hasTextUpdate && !hasFileUpdate) {
    return sendError(res, 400, "No updates provided.");
  }

  const updates = {};
  if (title !== undefined) updates.title = title;
  if (url !== undefined) updates.url = url;

  if (hasFileUpdate) {
    let uploadResult;
    try {
      uploadResult = await uploadImage(req.file.buffer, "profile-api/gig-images");
    } catch {
      return sendError(res, 500, "Failed to upload image. Please try again.");
    }

    const oldPublicId = gig.publicId;

    updates.image = uploadResult.secure_url;
    updates.publicId = uploadResult.public_id;

    let updatedGig;
    try {
      updatedGig = await Gig.findByIdAndUpdate(gig._id, updates, {
        new: true,
        runValidators: true,
      });
    } catch {
      await deleteImage(uploadResult.public_id).catch(() => {});
      return sendError(res, 500, "Failed to save gig. Please try again.");
    }

    if (oldPublicId) {
      await deleteImage(oldPublicId).catch(() => {});
    }

    return sendSuccess(res, 200, "Gig updated successfully.", { gig: formatGig(updatedGig) });
  }

  const updatedGig = await Gig.findByIdAndUpdate(gig._id, updates, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, 200, "Gig updated successfully.", { gig: formatGig(updatedGig) });
};

const deleteGig = async (req, res) => {
  const gig = await Gig.findOne({
    _id: req.params.id,
    adminId: req.admin._id,
  });

  if (!gig) {
    return sendError(res, 404, "Gig not found.");
  }

  if (gig.publicId) {
    try {
      await deleteImage(gig.publicId);
    } catch {
      return sendError(res, 500, "Failed to delete gig image. Please try again.");
    }
  }

  await Gig.findByIdAndDelete(gig._id);

  return sendSuccess(res, 200, "Gig deleted successfully.");
};

module.exports = { createGig, getAllGigs, updateGig, deleteGig };
