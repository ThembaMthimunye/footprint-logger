const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ─── MongoDB Connection ───
mongoose
  .connect(process.env.MONGO_URI || "mongodb+srv://Themba:Themba@98@cluster0.h4pesxs.mongodb.net/?appName=Cluster0")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ─── Schemas & Models ───
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const activitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  activity: { type: String, required: true },
  category: { type: String, enum: ["transport", "food", "energy"], required: true },
  co2PerUnit: { type: Number, required: true },
  quantity: { type: Number, required: true },
  totalCO2: { type: Number, required: true },
  date: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);
const Activity = mongoose.model("Activity", activitySchema);

// ─── Auth Middleware ───
const JWT_SECRET = process.env.JWT_SECRET || "footprint_logger_secret_key";

function auth(req, res, next) {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Access denied. No token provided." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token." });
  }
}

// ─── Auth Routes ───
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "Email already registered." });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    const token = jwt.sign({ id: user._id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: "Server error during registration." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials." });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "Invalid credentials." });

    const token = jwt.sign({ id: user._id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: "Server error during login." });
  }
});

// ─── Activity Routes ───
// Create a new activity log
app.post("/api/activities", auth, async (req, res) => {
  try {
    const { activity, category, co2PerUnit, quantity, date } = req.body;
    const totalCO2 = +(co2PerUnit * quantity).toFixed(3);
    const entry = await Activity.create({
      userId: req.user.id,
      activity,
      category,
      co2PerUnit,
      quantity,
      totalCO2,
      date: new Date(date),
    });
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ error: "Failed to log activity." });
  }
});

// Get all activities for the logged-in user (with optional category filter)
app.get("/api/activities", auth, async (req, res) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.category && req.query.category !== "all") {
      filter.category = req.query.category;
    }
    if (req.query.startDate || req.query.endDate) {
      filter.date = {};
      if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
      if (req.query.endDate) filter.date.$lte = new Date(req.query.endDate);
    }
    const activities = await Activity.find(filter).sort({ date: -1 });
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch activities." });
  }
});

// Delete an activity
app.delete("/api/activities/:id", auth, async (req, res) => {
  try {
    const entry = await Activity.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!entry) return res.status(404).json({ error: "Activity not found." });
    res.json({ message: "Activity deleted." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete activity." });
  }
});

// ─── Dashboard / Summary Routes ───
// User's total emissions grouped by category
app.get("/api/summary", auth, async (req, res) => {
  try {
    const summary = await Activity.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id) } },
      { $group: { _id: "$category", total: { $sum: "$totalCO2" }, count: { $sum: 1 } } },
    ]);
    const grandTotal = summary.reduce((s, c) => s + c.total, 0);
    res.json({ categories: summary, grandTotal: +grandTotal.toFixed(2) });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch summary." });
  }
});

// Weekly summary for the current week
app.get("/api/summary/weekly", auth, async (req, res) => {
  try {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const weekStart = new Date(now.setDate(diff));
    weekStart.setHours(0, 0, 0, 0);

    const weekly = await Activity.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.id),
          date: { $gte: weekStart },
        },
      },
      { $group: { _id: "$category", total: { $sum: "$totalCO2" }, count: { $sum: 1 } } },
    ]);
    const weekTotal = weekly.reduce((s, c) => s + c.total, 0);
    res.json({ weekStart, categories: weekly, weekTotal: +weekTotal.toFixed(2) });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch weekly summary." });
  }
});

// Community average (aggregated from all users)
app.get("/api/community-average", async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) return res.json({ transport: 0, food: 0, energy: 0 });

    const totals = await Activity.aggregate([
      { $group: { _id: "$category", total: { $sum: "$totalCO2" } } },
    ]);
    const avg = {};
    totals.forEach((t) => {
      avg[t._id] = +(t.total / userCount).toFixed(2);
    });
    res.json(avg);
  } catch (err) {
    res.status(500).json({ error: "Failed to calculate community average." });
  }
});

// ─── Insights Route ───
app.get("/api/insights", auth, async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.user.id });
    const catTotals = { transport: 0, food: 0, energy: 0 };
    activities.forEach((a) => {
      catTotals[a.category] += a.totalCO2;
    });

    const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const highestCategory = sorted[0][0];
    const highestAmount = +sorted[0][1].toFixed(2);

    const tips = {
      transport: [
        "Try cycling or walking for trips under 3 km",
        "Use public transport instead of driving alone",
        "Combine errands into one trip to reduce mileage",
      ],
      food: [
        "Try one meat-free day per week",
        "Swap beef for chicken to cut meal emissions by 75%",
        "Buy local and seasonal produce when possible",
      ],
      energy: [
        "Switch to LED bulbs throughout your home",
        "Lower your thermostat by 1°C to save ~10% on heating",
        "Take shorter showers to reduce water heating",
      ],
    };

    res.json({
      highestCategory,
      highestAmount,
      categoryBreakdown: catTotals,
      tips: tips[highestCategory],
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate insights." });
  }
});

// ─── Start Server ───
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));