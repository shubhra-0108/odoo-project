const express = require("express");
const router = express.Router();

const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver"); // make sure ye model bana ho

// 🔥 1. AI Suggestion API
router.get("/suggest", async (req, res) => {
  try {
    const { weight } = req.query;

    const vehicles = await Vehicle.find({
      status: "Available",
      maxLoadCapacity: { $gte: weight }, // ⚠️ field fix (important)
    }).sort({ maxLoadCapacity: 1 });

    const drivers = await Driver.find({
      status: "Available",
    }).sort({ safetyScore: -1 });

    res.json({
      success: true,
      bestVehicle: vehicles[0] || null,
      bestDriver: drivers[0] || null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📊 2. KPI API
router.get("/kpi", async (req, res) => {
  try {
    const total = await Vehicle.countDocuments();
    const active = await Vehicle.countDocuments({ status: "On Trip" });

    const utilization = total === 0 ? 0 : (active / total) * 100;

    res.json({
      totalVehicles: total,
      activeTrips: active,
      utilization: utilization.toFixed(2),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🔔 3. Alerts API
router.get("/alerts", async (req, res) => {
  try {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    const expiringDrivers = await Driver.find({
      expiryDate: { $lte: nextWeek },
    });

    res.json({
      alerts: expiringDrivers,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;