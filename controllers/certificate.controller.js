const Certificate = require("../models/certificate.model.js");
const { sendSuccess, sendError } = require("../utils/response.js");
const { uploadFile, deleteImage } = require("../utils/cloudinary.js");

const formatCertificate = (cert) => ({
  _id: cert._id,
  title: cert.title,
  url: cert.url,
  order: cert.order,
  createdAt: cert.createdAt,
  updatedAt: cert.updatedAt,
});

const createCertificate = async (req, res) => {
  const { title } = req.body;

  const last = await Certificate.findOne({ adminId: req.admin._id }).sort({ order: -1 }).select("order");
  const nextOrder = last ? last.order + 1 : 0;

  let uploadResult;
  try {
    uploadResult = await uploadFile(req.file.buffer, "profile-api/certificates");
  } catch {
    return sendError(res, 500, "Failed to upload certificate. Please try again.");
  }

  let certificate;
  try {
    certificate = await Certificate.create({
      adminId: req.admin._id,
      title,
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      order: nextOrder,
    });
  } catch {
    await deleteImage(uploadResult.public_id).catch(() => {});
    return sendError(res, 500, "Failed to save certificate. Please try again.");
  }

  return sendSuccess(res, 201, "Certificate created successfully.", {
    certificate: formatCertificate(certificate),
  });
};

const getAllCertificates = async (req, res) => {
  const certificates = await Certificate.find()
    .sort({ order: 1, _id: 1 })
    .select("-adminId -publicId");

  return sendSuccess(res, 200, "Certificates retrieved successfully.", { certificates });
};

const updateCertificate = async (req, res) => {
  const certificate = await Certificate.findOne({
    _id: req.params.id,
    adminId: req.admin._id,
  });

  if (!certificate) {
    return sendError(res, 404, "Certificate not found.");
  }

  const updates = {};
  if (req.body.title !== undefined) updates.title = req.body.title;

  if (req.file) {
    let uploadResult;
    try {
      uploadResult = await uploadFile(req.file.buffer, "profile-api/certificates");
    } catch {
      return sendError(res, 500, "Failed to upload certificate. Please try again.");
    }

    const oldPublicId = certificate.publicId;

    try {
      const updated = await Certificate.findByIdAndUpdate(
        certificate._id,
        { ...updates, url: uploadResult.secure_url, publicId: uploadResult.public_id },
        { new: true, runValidators: true }
      );

      await deleteImage(oldPublicId).catch(() => {});

      return sendSuccess(res, 200, "Certificate updated successfully.", {
        certificate: formatCertificate(updated),
      });
    } catch {
      await deleteImage(uploadResult.public_id).catch(() => {});
      return sendError(res, 500, "Failed to save certificate. Please try again.");
    }
  }

  if (Object.keys(updates).length === 0) {
    return sendSuccess(res, 200, "Certificate updated successfully.", {
      certificate: formatCertificate(certificate),
    });
  }

  const updated = await Certificate.findByIdAndUpdate(
    certificate._id,
    updates,
    { new: true, runValidators: true }
  );

  return sendSuccess(res, 200, "Certificate updated successfully.", {
    certificate: formatCertificate(updated),
  });
};

const deleteCertificate = async (req, res) => {
  const certificate = await Certificate.findOne({
    _id: req.params.id,
    adminId: req.admin._id,
  });

  if (!certificate) {
    return sendError(res, 404, "Certificate not found.");
  }

  try {
    await deleteImage(certificate.publicId);
  } catch {
    return sendError(res, 500, "Failed to delete certificate file. Please try again.");
  }

  await Certificate.findByIdAndDelete(certificate._id);

  return sendSuccess(res, 200, "Certificate deleted successfully.");
};

const reorderCertificates = async (req, res) => {
  const { ids } = req.body;

  const existing = await Certificate.find({ adminId: req.admin._id }).select("_id");
  const existingIds = existing.map((c) => c._id.toString());

  if (ids.length !== existingIds.length) {
    return sendError(res, 400, "The submitted list must contain all certificates exactly once.");
  }

  const submittedSet = new Set(ids);
  const allMatch = existingIds.every((id) => submittedSet.has(id));
  if (!allMatch) {
    return sendError(res, 400, "The submitted list must contain all certificates exactly once.");
  }

  const bulkOps = ids.map((id, index) => ({
    updateOne: {
      filter: { _id: id, adminId: req.admin._id },
      update: { $set: { order: index } },
    },
  }));

  const result = await Certificate.bulkWrite(bulkOps, { ordered: false });

  if (result.modifiedCount + result.matchedCount < ids.length) {
    return sendError(res, 500, "Reorder partially failed. Please try again.");
  }

  return sendSuccess(res, 200, "Certificates reordered successfully.");
};

module.exports = { createCertificate, getAllCertificates, updateCertificate, deleteCertificate, reorderCertificates };
