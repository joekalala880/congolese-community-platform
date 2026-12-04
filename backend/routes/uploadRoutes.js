const express = require("express");
const { upload, uploadToCloudinary } = require("../middlewares/upload");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

router.post("/", requireAuth, (req, res) => {
  upload.single("file")(req, res, async (error) => {
    if (error) {
      const tooBig = error.code === "LIMIT_FILE_SIZE";
      return res.status(400).json({
        message: tooBig ? "The file is too big (10 MB max)" : error.message || "File upload failed"
      });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    try {
      const result = await uploadToCloudinary(req.file);
      res.status(200).json({
        message: "File uploaded successfully",
        fileUrl: result.secure_url,
        fileName: req.file.originalname,
        filePublicId: result.public_id
      });
    } catch (uploadError) {
      console.error("UPLOAD ERROR:", uploadError.message);
      res.status(500).json({ message: "File upload failed" });
    }
  });
});

// Files are opened with GET /api/<service>/request/:id/file,
// which checks who is asking first.

module.exports = router;
