const fs = require("fs");
const path = require("path");
const cloudinary = require("../config/cloudinary");

const hasCloudinaryConfig = () =>
  Boolean(
    process.env.CLOUD_NAME &&
      process.env.CLOUD_API_KEY &&
      process.env.CLOUD_SECRET
  );

const removeLocalFile = (filePath) => {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.warn("Temp file cleanup failed:", err.message);
  }
};

const sanitizeFileName = (filename) =>
  path
    .parse(filename)
    .name.replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 80) + path.extname(filename).toLowerCase();

const uploadResumeToStorage = async (file, req) => {
  if (hasCloudinaryConfig()) {
    const publicId = `${Date.now()}-${sanitizeFileName(file.originalname || "resume.pdf")}`;
    const result = await cloudinary.uploader.upload(file.path, {
      folder: "smart-recruit-resumes",
      resource_type: "raw",
      public_id: publicId,
    });
    removeLocalFile(file.path);
    return result.secure_url;
  }

  return `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
};

module.exports = {
  uploadResumeToStorage,
  removeLocalFile,
};
