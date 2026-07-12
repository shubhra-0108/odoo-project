const Driver = require("../models/Driver");

// =======================
// Create Driver
// =======================
exports.createDriver = async (req, res) => {
  try {
    const {
      user,
      name,
      licenseNumber,
      licenseCategory,
      licenseExpiryDate,
      contactNumber,
      emergencyContact,
      yearsOfExperience,
      remarks,
    } = req.body;

    // Required Fields
    if (
      !name ||
      !licenseNumber ||
      !licenseCategory ||
      !licenseExpiryDate ||
      !contactNumber
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // Unique License Number
    const existingDriver = await Driver.findOne({ licenseNumber });

    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: "License Number already exists",
      });
    }

    // Auto Status based on License Expiry
    let status = "Available";

    if (new Date(licenseExpiryDate) < new Date()) {
      status = "Suspended";
    }

    // Use provided user ID or fall back to the logged-in admin user
    console.log("DEBUG: req.user is", req.user);
    const linkedUser = user || (req.user && req.user._id);
    console.log("DEBUG: linkedUser is", linkedUser);

    const driver = await Driver.create({
      user: linkedUser,

      name,
      licenseNumber,
      licenseCategory,
      licenseExpiryDate,
      contactNumber,
      emergencyContact,
      yearsOfExperience: yearsOfExperience || 0,
      remarks: remarks || "",
      safetyScore: 100,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Driver registered successfully",
      data: driver,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


// =======================
// Get All Drivers
// =======================
exports.getDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================
// Get Driver By ID
// =======================
exports.getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: driver,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================
// Update Driver
// =======================
exports.updateDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Driver updated successfully",
      data: driver,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================
// Delete Driver
// =======================
exports.deleteDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndDelete(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Driver deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================
// Update Driver Status
// =======================
exports.updateDriverStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["Available", "On Trip", "Off Duty", "Suspended"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Driver status updated",
      data: driver,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================
// Get Available Drivers
// =======================
exports.getAvailableDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find({ status: "Available" }).sort({
      safetyScore: -1,
    });

    return res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================
// Get Top Drivers
// =======================
exports.getTopDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find()
      .sort({ safetyScore: -1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================
// Get Driver Statistics
// =======================
exports.getDriverStatistics = async (req, res) => {
  try {
    const totalDrivers = await Driver.countDocuments();

    const availableDrivers = await Driver.countDocuments({
      status: "Available",
    });

    const onTripDrivers = await Driver.countDocuments({
      status: "On Trip",
    });

    const suspendedDrivers = await Driver.countDocuments({
      status: "Suspended",
    });

    const expiringLicenses = await Driver.countDocuments({
      licenseExpiryDate: {
        $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        $gte: new Date(),
      },
    });

    return res.status(200).json({
      success: true,
      statistics: {
        totalDrivers,
        availableDrivers,
        onTripDrivers,
        suspendedDrivers,
        expiringLicenses,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};