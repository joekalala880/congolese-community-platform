const express = require("express");
const Story = require("../models/Story");
const {
  requireAuth,
  setOwnerFromToken,
  requireOwnerOrAdmin
} = require("../middlewares/auth");

const router = express.Router();

const {
  getStories,
  createStory,
  updateStory,
  deleteStory,
  likeStory,
  commentStory,
} = require("../controllers/storyController");

router.get("/", getStories);
router.post("/", requireAuth, setOwnerFromToken, createStory);

router.put("/:id", requireAuth, requireOwnerOrAdmin(Story), updateStory);
router.put("/:id/like", requireAuth, likeStory);
router.put("/:id/comment", requireAuth, commentStory);

router.delete("/:id", requireAuth, requireOwnerOrAdmin(Story), deleteStory);

module.exports = router;