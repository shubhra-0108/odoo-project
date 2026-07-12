const Vehicle = require("../models/Vehicle");

// ✅ Add Vehicle
exports.createVehicle = async (req, res) => {
  try {
    const vehicle = new Vehicle(req.body);
    await vehicle.save();
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get Vehicles
exports.getVehicles = async (req, res) => {
  const vehicles = await Vehicle.find();
  res.json(vehicles);
};

// ✅ Send vehicle to maintenance
exports.sendToMaintenance = async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);

  vehicle.status = "In Shop";
  await vehicle.save();

  res.json({ message: "Vehicle in maintenance" });
};

// ✅ Complete maintenance
exports.completeMaintenance = async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);

  vehicle.status = "Available";
  await vehicle.save();

  res.json({ message: "Vehicle available again" });
};

// 🔥 Vehicle Utilization %
exports.getUtilization = async (req, res) => {
  try {
    const totalVehicles = await Vehicle.countDocuments();

    const activeVehicles = await Vehicle.countDocuments({
      status: "On Trip",
    });

    const utilization =
      totalVehicles === 0
        ? 0
        : ((activeVehicles / totalVehicles) * 100).toFixed(2);

    res.json({
      totalVehicles,
      activeVehicles,
      utilization: utilization + "%",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};