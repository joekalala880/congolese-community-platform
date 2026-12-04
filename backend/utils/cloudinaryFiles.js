const cloudinary = require("../config/cloudinary");

// How long a download link works, in seconds.
const LINK_LIFETIME = 5 * 60;

// Reads a stored Cloudinary address like
//   https://res.cloudinary.com/<cloud>/raw/authenticated/v123/folder/file.pdf
//   https://res.cloudinary.com/<cloud>/image/upload/v123/folder/photo.jpg
// and returns the parts we need to make a signed link.
const parseCloudinaryUrl = (fileUrl) => {
  let url;
  try {
    url = new URL(fileUrl);
  } catch (error) {
    return null;
  }
  if (url.hostname !== "res.cloudinary.com") return null;

  // [cloud, resourceType, type, (s--sig--), (v123), ...path]
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts.length < 4) return null;

  const resourceType = parts[1];
  const type = parts[2];
  let rest = parts.slice(3);
  if (rest[0] && /^s--.+--$/.test(rest[0])) rest = rest.slice(1);
  if (rest[0] && /^v\d+$/.test(rest[0])) rest = rest.slice(1);
  if (rest.length === 0) return null;

  if (!["image", "raw", "video"].includes(resourceType)) return null;
  if (!["upload", "authenticated", "private"].includes(type)) return null;

  const path = rest.join("/");

  // Raw files keep their extension in the public id; images don't.
  if (resourceType === "raw") {
    return { resourceType, type, publicId: path, format: "" };
  }
  const dot = path.lastIndexOf(".");
  if (dot === -1) return { resourceType, type, publicId: path, format: "" };
  return {
    resourceType,
    type,
    publicId: path.slice(0, dot),
    format: path.slice(dot + 1)
  };
};

// A download link that stops working after LINK_LIFETIME seconds.
const signedDownloadUrl = (fileUrl) => {
  const file = parseCloudinaryUrl(fileUrl);
  if (!file) return null;

  return cloudinary.utils.private_download_url(file.publicId, file.format, {
    resource_type: file.resourceType,
    type: file.type,
    expires_at: Math.floor(Date.now() / 1000) + LINK_LIFETIME
  });
};

// Route handler: GET /request/:id/file
// Use it after requireAuth and requireOwnerOrAdmin(Model).
const sendFileLink = (Model) => async (req, res) => {
  try {
    const doc = await Model.findById(req.params.id);
    if (!doc || !doc.fileUrl) {
      return res.status(404).json({ message: "No file for this request" });
    }
    const url = signedDownloadUrl(doc.fileUrl);
    if (!url) {
      return res.status(500).json({ message: "Could not open this file" });
    }
    res.json({ url, fileName: doc.fileName });
  } catch (error) {
    res.status(500).json({ message: "Could not open this file" });
  }
};

module.exports = { parseCloudinaryUrl, signedDownloadUrl, sendFileLink };
