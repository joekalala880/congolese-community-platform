const express = require("express");

const {
  registerUser,
  loginUser,
  forgotPassword,
  getUsers,
  deleteUser,
  updateUserRole
} = require("../controllers/authController");

const { requireAuth, requireAdmin } = require("../middlewares/auth");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);

router.get("/users", requireAuth, requireAdmin, getUsers);
router.delete("/users/:id", requireAuth, requireAdmin, deleteUser);
router.put("/users/:id/role", requireAuth, requireAdmin, updateUserRole);

router.get("/test", (req, res) => {
  res.send("Auth routes working");
});

module.exports = router;