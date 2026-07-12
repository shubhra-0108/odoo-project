const Driver = require("../models/Driver");

// ✅ Add Driver
exports.createDriver = async (req, res) => {
  try {
    const driver = new Driver(req.body);
    await driver.save();
    res.json(driver);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get Drivers
exports.getDrivers = async (req, res) => {
  const drivers = await Driver.find();
  res.json(drivers);
};