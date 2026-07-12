const express = require("express");
const router = express.Router();

const Vehicle = require("../models/Vehicle");

// ✅ CREATE VEHICLE (POST)
router.post("/", async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ GET ALL VEHICLES
router.get("/", async (req, res) => {
  const vehicles = await Vehicle.find();
  res.json(vehicles);
});

module.exports = router;