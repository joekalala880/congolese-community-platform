const express = require("express");

const {
  createHousingRequest,
  getHousingRequests,
  deleteHousingRequest,
  updateHousingRequestStatus
} = require("../controllers/housingController");

const HousingRequest = require("../models/HousingRequest");
const {
  requireAuth,
  requireAdmin,
  setOwnerFromToken,
  requireOwnerOrAdmin
} = require("../middlewares/auth");
const { sendFileLink } = require("../utils/cloudinaryFiles");

const router = express.Router();

router.post("/request", requireAuth, setOwnerFromToken, createHousingRequest);
router.get("/requests", requireAuth, getHousingRequests);
router.get("/request/:id/file", requireAuth, requireOwnerOrAdmin(HousingRequest), sendFileLink(HousingRequest));
router.delete("/request/:id", requireAuth, requireOwnerOrAdmin(HousingRequest), deleteHousingRequest);
router.put("/request/:id", requireAuth, requireAdmin, updateHousingRequestStatus);

module.exports = router;