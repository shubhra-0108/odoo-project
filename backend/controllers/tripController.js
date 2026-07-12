const Trip = require("../models/Trip");
const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver");

// ✅ CREATE TRIP (Manual)
exports.createTrip = async (req, res) => {
  try {
    const { vehicleId, driverId, cargoWeight } = req.body;

    const vehicle = await Vehicle.findById(vehicleId);
    const driver = await Driver.findById(driverId);

    if (!vehicle || vehicle.status !== "Available") {
      return res.status(400).json({ message: "Vehicle not available" });
    }

    if (!driver || driver.status !== "Available") {
      return res.status(400).json({ message: "Driver not available" });
    }

    if (cargoWeight > vehicle.maxLoadCapacity) {
      return res.status(400).json({ message: "Overload!" });
    }

    const trip = await Trip.create({
      vehicleId,
      driverId,
      cargoWeight,
      status: "Dispatched",
    });

    vehicle.status = "On Trip";
    driver.status = "On Trip";

    await vehicle.save();
    await driver.save();

    res.json({ message: "Trip Created", trip });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ SMART AUTO ASSIGN (BEST FEATURE 🔥)
exports.smartAssignTrip = async (req, res) => {
  try {
    const { cargoWeight } = req.body;

    const vehicle = await Vehicle.findOne({
      status: "Available",
      maxLoadCapacity: { $gte: cargoWeight }
    }).sort({ maxLoadCapacity: 1 });

    const driver = await Driver.findOne({
      status: "Available"
    }).sort({ safetyScore: -1 });

    if (!vehicle || !driver) {
      return res.status(400).json({ message: "No resources available" });
    }

    const trip = await Trip.create({
      vehicleId: vehicle._id,
      driverId: driver._id,
      cargoWeight,
      status: "Dispatched"
    });

    vehicle.status = "On Trip";
    driver.status = "On Trip";

    await vehicle.save();
    await driver.save();

    res.json({
      message: "Smart Trip Assigned 🚀",
      trip,
      vehicle,
      driver
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ COMPLETE TRIP (FINAL CLEAN VERSION)
exports.completeTrip = async (req, res) => {
  try {
    const { fuelUsed, distance, isSafe } = req.body;

    const trip = await Trip.findById(req.params.id);

    const vehicle = await Vehicle.findById(trip.vehicleId);
    const driver = await Driver.findById(trip.driverId);

    trip.status = "Completed";

    // 🔥 Fuel Efficiency
    const efficiency = distance / fuelUsed;

    // 🔥 Safety Score
    if (isSafe) {
      driver.safetyScore += 5;
    } else {
      driver.safetyScore -= 10;
    }

    vehicle.status = "Available";
    driver.status = "Available";

    await trip.save();
    await vehicle.save();
    await driver.save();

    res.json({
      message: "Trip Completed",
      fuelEfficiency: efficiency,
      safetyScore: driver.safetyScore
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};