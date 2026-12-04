const express = require("express");

const {
  createHealthcareRequest,
  getHealthcareRequests,
  deleteHealthcareRequest,
  resolveHealthcareRequest
} = require("../controllers/healthcareController");

const HealthcareRequest = require("../models/HealthcareRequest");
const {
  requireAuth,
  requireAdmin,
  setOwnerFromToken,
  requireOwnerOrAdmin
} = require("../middlewares/auth");

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("Healthcare route works");
});

router.post("/request", requireAuth, setOwnerFromToken, createHealthcareRequest);

router.get("/requests", requireAuth, getHealthcareRequests);

router.delete("/request/:id", requireAuth, requireOwnerOrAdmin(HealthcareRequest), deleteHealthcareRequest);

router.put("/request/:id", requireAuth, requireAdmin, resolveHealthcareRequest);

module.exports = router;