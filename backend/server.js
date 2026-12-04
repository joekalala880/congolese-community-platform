require("dotenv").config();

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Add it to the environment before starting the server.");
  process.exit(1);
}
const mongoose = require("mongoose");

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const housingRoutes = require("./routes/housingRoutes");
const immigrationRoutes = require("./routes/immigrationRoutes");
const foodRoutes = require("./routes/foodRoutes");
const healthcareRoutes = require("./routes/healthcareRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const storyRoutes = require("./routes/storyRoutes");

const app = express();

app.use(
  cors({
    origin: [
      "https://congolese-community-platform.vercel.app",
      "http://localhost:5173"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true
  })
);

app.use(express.json());

connectDB();
app.use("/api/stories", storyRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/housing", housingRoutes);
app.use("/api/immigration", immigrationRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/healthcare", healthcareRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to Congolese Community Support System");
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});