const cloudinary = require("../config/cloudinary.js");

const uploadImage = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

const uploadFile = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "auto" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

const deleteImage = async (publicId) => {
  await cloudinary.uploader.destroy(publicId);
};

const extractPublicId = (secureUrl) => {
  const parts = secureUrl.split("/");
  const uploadIndex = parts.indexOf("upload");
  const relevantParts = parts.slice(uploadIndex + 2);
  const lastPart = relevantParts[relevantParts.length - 1];
  relevantParts[relevantParts.length - 1] = lastPart.replace(/\.[^/.]+$/, "");
  return relevantParts.join("/");
};

module.exports = { uploadImage, uploadFile, deleteImage, extractPublicId };
