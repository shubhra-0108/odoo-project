const Vehicle = require("../models/Vehicle");
const Trip = require("../models/Trip");

// ======================================================
// CREATE VEHICLE
// ======================================================

exports.createVehicle = async (req, res) => {
  try {
    const {
      registrationNumber,
      vehicleName,
      model,
      vehicleType,
      maxLoadCapacity,
      odometer,
      acquisitionCost,
    } = req.body;

    // Required Fields
    if (
      !registrationNumber ||
      !vehicleName ||
      !model ||
      !vehicleType ||
      !maxLoadCapacity ||
      acquisitionCost == null
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // Duplicate Registration Number
    const existingVehicle = await Vehicle.findOne({
      registrationNumber: registrationNumber.toUpperCase(),
    });

    if (existingVehicle) {
      return res.status(400).json({
        success: false,
        message: "Vehicle registration number already exists",
      });
    }

    const vehicle = await Vehicle.create({
      registrationNumber: registrationNumber.toUpperCase(),
      vehicleName,
      model,
      vehicleType,
      maxLoadCapacity,
      odometer: odometer || 0,
      acquisitionCost,
      status: "Available",
    });

    res.status(201).json({
      success: true,
      message: "Vehicle registered successfully",
      vehicle,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// GET ALL VEHICLES
// ======================================================

exports.getVehicles = async (req, res) => {
  try {
    const {
      status,
      vehicleType,
      page = 1,
      limit = 10,
      search,
    } = req.query;

    const filter = {};

    if (status) filter.status = status;

    if (vehicleType) filter.vehicleType = vehicleType;

    if (search) {
      filter.$or = [
        {
          registrationNumber: {
            $regex: search,
            $options: "i",
          },
        },
        {
          vehicleName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          model: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const vehicles = await Vehicle.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Vehicle.countDocuments(filter);

    res.status(200).json({
      success: true,
      total,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      vehicles,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// GET VEHICLE BY ID
// ======================================================

exports.getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    // Last 5 Trips
    const recentTrips = await Trip.find({
      vehicle: vehicle._id,
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      vehicle,
      recentTrips,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// UPDATE VEHICLE
// ======================================================

exports.updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    // Prevent changing registration number to duplicate
    if (
      req.body.registrationNumber &&
      req.body.registrationNumber !== vehicle.registrationNumber
    ) {
      const exists = await Vehicle.findOne({
        registrationNumber: req.body.registrationNumber.toUpperCase(),
      });

      if (exists) {
        return res.status(400).json({
          success: false,
          message: "Registration number already exists",
        });
      }

      vehicle.registrationNumber =
        req.body.registrationNumber.toUpperCase();
    }

    if (req.body.vehicleName)
      vehicle.vehicleName = req.body.vehicleName;

    if (req.body.model)
      vehicle.model = req.body.model;

    if (req.body.vehicleType)
      vehicle.vehicleType = req.body.vehicleType;

    if (req.body.maxLoadCapacity)
      vehicle.maxLoadCapacity =
        req.body.maxLoadCapacity;

    if (
      req.body.odometer != null &&
      req.body.odometer >= vehicle.odometer
    ) {
      vehicle.odometer = req.body.odometer;
    }

    if (req.body.acquisitionCost)
      vehicle.acquisitionCost =
        req.body.acquisitionCost;

    await vehicle.save();

    res.status(200).json({
      success: true,
      message: "Vehicle updated successfully",
      vehicle,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
// ======================================================
// DELETE VEHICLE
// ======================================================

exports.deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    if (vehicle.status === "On Trip") {
      return res.status(400).json({
        success: false,
        message: "Vehicle is currently on trip. Cannot delete.",
      });
    }

    await vehicle.deleteOne();

    res.status(200).json({
      success: true,
      message: "Vehicle deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// SEND VEHICLE TO MAINTENANCE
// ======================================================

exports.sendToMaintenance = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    if (vehicle.status === "On Trip") {
      return res.status(400).json({
        success: false,
        message: "Vehicle is on an active trip",
      });
    }

    if (vehicle.status === "Retired") {
      return res.status(400).json({
        success: false,
        message: "Retired vehicle cannot be maintained",
      });
    }

    vehicle.status = "In Shop";
    vehicle.lastMaintenanceDate = new Date();

    await vehicle.save();

    res.status(200).json({
      success: true,
      message: "Vehicle moved to maintenance",
      vehicle,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// COMPLETE MAINTENANCE
// ======================================================

exports.completeMaintenance = async (req, res) => {

  try {

    const { maintenanceCost = 0 } = req.body;

    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {

      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });

    }

    if (vehicle.status !== "In Shop") {

      return res.status(400).json({
        success: false,
        message: "Vehicle is not under maintenance",
      });

    }

    vehicle.status = "Available";

    vehicle.totalMaintenanceCost += maintenanceCost;

    vehicle.nextMaintenanceDue =
      vehicle.odometer + 10000;

    await vehicle.save();

    res.status(200).json({
      success: true,
      message: "Maintenance completed",
      vehicle,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// RETIRE VEHICLE
// ======================================================

exports.retireVehicle = async (req, res) => {

  try {

    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {

      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });

    }

    if (vehicle.status === "On Trip") {

      return res.status(400).json({
        success: false,
        message: "Vehicle is currently on trip",
      });

    }

    vehicle.status = "Retired";

    await vehicle.save();

    res.status(200).json({
      success: true,
      message: "Vehicle retired successfully",
      vehicle,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// VEHICLE UTILIZATION
// ======================================================

exports.getUtilization = async (req, res) => {

  try {

    const totalVehicles =
      await Vehicle.countDocuments();

    const activeVehicles =
      await Vehicle.countDocuments({
        status: "On Trip",
      });

    const availableVehicles =
      await Vehicle.countDocuments({
        status: "Available",
      });

    const maintenanceVehicles =
      await Vehicle.countDocuments({
        status: "In Shop",
      });

    const retiredVehicles =
      await Vehicle.countDocuments({
        status: "Retired",
      });

    const utilization =
      totalVehicles === 0
        ? 0
        : (
            (activeVehicles / totalVehicles) *
            100
          ).toFixed(2);

    res.status(200).json({

      success: true,

      data: {

        totalVehicles,

        activeVehicles,

        availableVehicles,

        maintenanceVehicles,

        retiredVehicles,

        utilization: utilization + "%",

      },

    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// MAINTENANCE DUE ALERTS
// ======================================================

exports.maintenanceAlerts = async (req, res) => {

  try {

    const vehicles = await Vehicle.find();

    const alerts = vehicles.filter(
      (vehicle) =>
        vehicle.odometer >= vehicle.nextMaintenanceDue
    );

    res.status(200).json({

      success: true,

      count: alerts.length,

      alerts,

    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// VEHICLE ANALYTICS
// ======================================================

exports.vehicleAnalytics = async (req, res) => {

  try {

    const vehicles = await Vehicle.find();

    const analytics = vehicles.map((vehicle) => ({

      id: vehicle._id,

      registrationNumber:
        vehicle.registrationNumber,

      vehicleName:
        vehicle.vehicleName,

      totalTrips:
        vehicle.totalTrips,

      totalDistance:
        vehicle.totalDistance,

      totalRevenue:
        vehicle.totalRevenue,

      operationalCost:
        vehicle.operationalCost,

      roi:
        vehicle.roi,

      fuelEfficiency:
        vehicle.averageFuelEfficiency,

      maintenanceDue:
        vehicle.maintenanceDue,

      status:
        vehicle.status,

    }));

    res.status(200).json({

      success: true,

      analytics,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// TOP PERFORMING VEHICLE
// ======================================================

exports.topVehicle = async (req, res) => {

  try {

    const vehicle = await Vehicle.findOne()
      .sort({
        totalRevenue: -1,
      });

    res.status(200).json({

      success: true,

      vehicle,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// GET AVAILABLE VEHICLES
// ======================================================

exports.getAvailableVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ status: "Available" }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// GET VEHICLE STATISTICS
// ======================================================

exports.getVehicleStatistics = async (req, res) => {
  try {
    const totalVehicles = await Vehicle.countDocuments();

    const availableVehicles = await Vehicle.countDocuments({
      status: "Available",
    });

    const onTripVehicles = await Vehicle.countDocuments({
      status: "On Trip",
    });

    const inShopVehicles = await Vehicle.countDocuments({
      status: "In Shop",
    });

    const retiredVehicles = await Vehicle.countDocuments({
      status: "Retired",
    });

    res.status(200).json({
      success: true,
      statistics: {
        totalVehicles,
        availableVehicles,
        onTripVehicles,
        inShopVehicles,
        retiredVehicles,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};