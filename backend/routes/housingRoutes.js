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

const router = express.Router();

router.post("/request", requireAuth, setOwnerFromToken, createHousingRequest);
router.get("/requests", requireAuth, getHousingRequests);
router.delete("/request/:id", requireAuth, requireOwnerOrAdmin(HousingRequest), deleteHousingRequest);
router.put("/request/:id", requireAuth, requireAdmin, updateHousingRequestStatus);

module.exports = router;