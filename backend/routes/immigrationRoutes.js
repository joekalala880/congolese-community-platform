const express = require("express");

const {
  createImmigrationRequest,
  getImmigrationRequests,
  deleteImmigrationRequest,
  updateImmigrationRequestStatus
} = require("../controllers/immigrationController");

const ImmigrationRequest = require("../models/ImmigrationRequest");
const {
  requireAuth,
  requireAdmin,
  setOwnerFromToken,
  requireOwnerOrAdmin
} = require("../middlewares/auth");
const { sendFileLink } = require("../utils/cloudinaryFiles");

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("Immigration route works");
});

router.post("/request", requireAuth, setOwnerFromToken, createImmigrationRequest);
router.get("/requests", requireAuth, getImmigrationRequests);
router.get("/request/:id/file", requireAuth, requireOwnerOrAdmin(ImmigrationRequest), sendFileLink(ImmigrationRequest));
router.delete("/request/:id", requireAuth, requireOwnerOrAdmin(ImmigrationRequest), deleteImmigrationRequest);
router.put("/request/:id", requireAuth, requireAdmin, updateImmigrationRequestStatus);

module.exports = router;