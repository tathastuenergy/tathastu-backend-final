const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = (filePath, folder = "uploads") => {
  return cloudinary.uploader.upload(filePath, {
    folder,
  });
};

const deleteFromCloudinary = (public_id) => {
  return cloudinary.uploader.destroy(public_id);
};

module.exports = { uploadToCloudinary, deleteFromCloudinary };
