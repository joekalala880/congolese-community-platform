const multer = require("multer");
const cloudinary = require("../config/cloudinary");

// The file type comes from the checked MIME type, never from the file name,
// so nothing the user typed is passed to Cloudinary.
const allowedTypes = {
  "image/jpeg": { format: "jpg", resourceType: "image" },
  "image/png": { format: "png", resourceType: "image" },
  "image/webp": { format: "webp", resourceType: "image" },
  "application/pdf": { format: "pdf", resourceType: "raw" },
  "application/msword": { format: "doc", resourceType: "raw" },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { format: "docx", resourceType: "raw" }
};

const fileFilter = (req, file, cb) => {
  if (allowedTypes[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF, Word, and image files are allowed"));
  }
};

// Files are kept in memory only until they are sent to Cloudinary.
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }
});

// "authenticated" files can only be opened with a signed link from our API.
const uploadToCloudinary = (file) => {
  const { format, resourceType } = allowedTypes[file.mimetype];
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "congolese-community-uploads",
        resource_type: resourceType,
        format: resourceType === "image" ? format : undefined,
        // raw files keep their extension in the public id
        public_id: resourceType === "raw" ? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${format}` : undefined,
        type: "authenticated"
      },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(file.buffer);
  });
};

module.exports = { upload, uploadToCloudinary };
