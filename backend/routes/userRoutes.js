const express = require("express");
const User = require("../models/User");

const { requireAuth, requireAdmin } = require("../middlewares/auth");

const router = express.Router();

// Every route here is for admins only.
router.use(requireAuth, requireAdmin);

router.get("/", async (req, res) => {
  try {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;