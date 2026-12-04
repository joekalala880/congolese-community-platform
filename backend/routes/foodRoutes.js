const express = require("express");

const {
  createFoodRequest,
  getFoodRequests,
  deleteFoodRequest,
  updateFoodRequestStatus
} = require("../controllers/foodController");

const FoodRequest = require("../models/FoodRequest");
const {
  requireAuth,
  requireAdmin,
  setOwnerFromToken,
  requireOwnerOrAdmin
} = require("../middlewares/auth");
const { sendFileLink } = require("../utils/cloudinaryFiles");

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("Food route works");
});

router.post("/request", requireAuth, setOwnerFromToken, createFoodRequest);

router.get("/requests", requireAuth, getFoodRequests);

router.get("/request/:id/file", requireAuth, requireOwnerOrAdmin(FoodRequest), sendFileLink(FoodRequest));
router.delete("/request/:id", requireAuth, requireOwnerOrAdmin(FoodRequest), deleteFoodRequest);

router.put("/request/:id", requireAuth, requireAdmin, updateFoodRequestStatus);

module.exports = router;