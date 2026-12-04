const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Checks the "Authorization: Bearer <token>" header and loads the user.
// The user is read from the database on every request, so a deleted user
// or a user whose admin role was removed loses access right away.
const requireAuth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please log in" });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Your session expired, please log in again" });
  }

  try {
    const user = await User.findById(payload.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Please log in" });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admins only" });
  }
  next();
};

// For new requests and stories: the owner comes from the login token,
// not from what the browser sends.
const setOwnerFromToken = (req, res, next) => {
  req.body.userEmail = req.user.email;
  req.body.userName = req.body.userName || req.user.firstName || "User";
  next();
};

// Lets the owner (matched by email) or an admin continue.
const requireOwnerOrAdmin = (Model) => async (req, res, next) => {
  try {
    const doc = await Model.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: "Not found" });
    }
    if (req.user.role !== "admin" && doc.userEmail !== req.user.email) {
      return res.status(403).json({ message: "You can only change your own items" });
    }
    next();
  } catch (error) {
    res.status(400).json({ message: "Invalid id" });
  }
};

// Admins see everything, everyone else only their own items.
const ownerFilter = (req) =>
  req.user.role === "admin" ? {} : { userEmail: req.user.email };

module.exports = {
  requireAuth,
  requireAdmin,
  setOwnerFromToken,
  requireOwnerOrAdmin,
  ownerFilter
};
