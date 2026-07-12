const Maintenance = require("../models/Maintenance");
const Vehicle = require("../models/Vehicle");

// ======================================================
// CREATE MAINTENANCE
// ======================================================

exports.createMaintenance = async (req, res) => {
  try {
    const {
      vehicle,
      maintenanceType,
      description,
      serviceCenter,
      mechanicName,
      estimatedCost,
      odometerReading,
      priority,
      scheduledDate,
      warrantyAvailable,
      remarks,
    } = req.body;

    if (
      !vehicle ||
      !maintenanceType ||
      !description ||
      !serviceCenter ||
      !odometerReading ||
      !scheduledDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const existingVehicle = await Vehicle.findById(vehicle);

    if (!existingVehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    if (existingVehicle.status === "On Trip") {
      return res.status(400).json({
        success: false,
        message: "Vehicle is currently on trip",
      });
    }

    if (existingVehicle.status === "Retired") {
      return res.status(400).json({
        success: false,
        message: "Retired vehicle cannot be maintained",
      });
    }

    const maintenance = await Maintenance.create({
      vehicle,
      maintenanceType,
      description,
      serviceCenter,
      mechanicName,
      estimatedCost,
      odometerReading,
      priority,
      scheduledDate,
      warrantyAvailable,
      remarks,
      status: "Scheduled",
    });

    existingVehicle.status = "In Shop";
    await existingVehicle.save();

    res.status(201).json({
      success: true,
      message: "Maintenance scheduled successfully",
      maintenance,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// GET ALL MAINTENANCE RECORDS
// ======================================================

exports.getMaintenances = async (req, res) => {

  try {

    const {
      page = 1,
      limit = 10,
      status,
      priority,
      maintenanceType,
    } = req.query;

    const filter = {};

    if (status) filter.status = status;

    if (priority) filter.priority = priority;

    if (maintenanceType)
      filter.maintenanceType = maintenanceType;

    const maintenances = await Maintenance.find(filter)
      .populate("vehicle")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total =
      await Maintenance.countDocuments(filter);

    res.status(200).json({

      success: true,

      total,

      currentPage: Number(page),

      totalPages: Math.ceil(total / limit),

      maintenances,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// GET MAINTENANCE BY ID
// ======================================================

exports.getMaintenanceById = async (req, res) => {

  try {

    const maintenance =
      await Maintenance.findById(req.params.id)
        .populate("vehicle")
        .populate("trip");

    if (!maintenance) {

      return res.status(404).json({
        success: false,
        message: "Maintenance record not found",
      });

    }

    res.status(200).json({

      success: true,

      maintenance,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// START MAINTENANCE
// ======================================================

exports.startMaintenance = async (req, res) => {

  try {

    const maintenance =
      await Maintenance.findById(req.params.id);

    if (!maintenance) {

      return res.status(404).json({
        success: false,
        message: "Maintenance record not found",
      });

    }

    if (maintenance.status !== "Scheduled") {

      return res.status(400).json({
        success: false,
        message: "Maintenance already started",
      });

    }

    maintenance.status = "In Progress";

    maintenance.startDate = new Date();

    await maintenance.save();

    res.status(200).json({

      success: true,

      message: "Maintenance started successfully",

      maintenance,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// UPDATE MAINTENANCE
// ======================================================

exports.updateMaintenance = async (req, res) => {

  try {

    const maintenance =
      await Maintenance.findById(req.params.id);

    if (!maintenance) {

      return res.status(404).json({
        success: false,
        message: "Maintenance record not found",
      });

    }

    if (
      maintenance.status === "Completed" ||
      maintenance.status === "Cancelled"
    ) {

      return res.status(400).json({
        success: false,
        message: "Cannot update completed/cancelled maintenance",
      });

    }

    Object.assign(maintenance, req.body);

    await maintenance.save();

    res.status(200).json({

      success: true,

      message: "Maintenance updated successfully",

      maintenance,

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
    const {
      actualCost = 0,
      invoiceNumber,
      remarks,
    } = req.body;

    const maintenance = await Maintenance.findById(req.params.id);

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: "Maintenance record not found",
      });
    }

    if (maintenance.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Maintenance already completed",
      });
    }

    const vehicle = await Vehicle.findById(maintenance.vehicle);

    maintenance.actualCost = actualCost;
    maintenance.invoiceNumber = invoiceNumber;
    maintenance.remarks = remarks;
    maintenance.completedDate = new Date();
    maintenance.status = "Completed";

    vehicle.status = "Available";

    // Update vehicle maintenance history
    vehicle.lastMaintenanceDate = new Date();

    // Next service after 10,000 km
    vehicle.nextMaintenanceDue =
      vehicle.odometer + 10000;

    // These fields require the updated Vehicle model
    if (typeof vehicle.totalMaintenanceCost === "number") {
      vehicle.totalMaintenanceCost += actualCost;
    }

    await maintenance.save();
    await vehicle.save();

    res.status(200).json({
      success: true,
      message: "Maintenance completed successfully",
      maintenance,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// CANCEL MAINTENANCE
// ======================================================

exports.cancelMaintenance = async (req, res) => {

  try {

    const maintenance =
      await Maintenance.findById(req.params.id);

    if (!maintenance) {

      return res.status(404).json({
        success: false,
        message: "Maintenance record not found",
      });

    }

    if (maintenance.status === "Completed") {

      return res.status(400).json({
        success: false,
        message: "Completed maintenance cannot be cancelled",
      });

    }

    maintenance.status = "Cancelled";

    await maintenance.save();

    const vehicle =
      await Vehicle.findById(maintenance.vehicle);

    if (vehicle) {

      vehicle.status = "Available";

      await vehicle.save();

    }

    res.status(200).json({

      success: true,

      message: "Maintenance cancelled successfully",

      maintenance,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// DELETE MAINTENANCE
// ======================================================

exports.deleteMaintenance = async (req, res) => {

  try {

    const maintenance =
      await Maintenance.findById(req.params.id);

    if (!maintenance) {

      return res.status(404).json({
        success: false,
        message: "Maintenance record not found",
      });

    }

    if (maintenance.status === "In Progress") {

      return res.status(400).json({
        success: false,
        message: "Cannot delete maintenance in progress",
      });

    }

    await maintenance.deleteOne();

    res.status(200).json({

      success: true,

      message: "Maintenance deleted successfully",

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// UPCOMING MAINTENANCE ALERTS
// ======================================================

exports.upcomingMaintenance = async (req, res) => {

  try {

    const today = new Date();

    const next7Days = new Date();

    next7Days.setDate(today.getDate() + 7);

    const maintenances = await Maintenance.find({

      status: "Scheduled",

      scheduledDate: {

        $gte: today,

        $lte: next7Days,

      },

    }).populate("vehicle");

    res.status(200).json({

      success: true,

      count: maintenances.length,

      maintenances,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// HIGH PRIORITY MAINTENANCE
// ======================================================

exports.highPriorityMaintenances = async (req, res) => {

  try {

    const maintenances =
      await Maintenance.find({

        priority: {

          $in: ["High", "Critical"],

        },

        status: {

          $ne: "Completed",

        },

      }).populate("vehicle");

    res.status(200).json({

      success: true,

      count: maintenances.length,

      maintenances,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// MAINTENANCE ANALYTICS
// ======================================================

exports.maintenanceAnalytics = async (req, res) => {

  try {

    const records = await Maintenance.find();

    const totalMaintenance = records.length;

    const completed = records.filter(
      (r) => r.status === "Completed"
    ).length;

    const inProgress = records.filter(
      (r) => r.status === "In Progress"
    ).length;

    const scheduled = records.filter(
      (r) => r.status === "Scheduled"
    ).length;

    const totalCost = records.reduce(
      (sum, r) => sum + r.actualCost,
      0
    );

    const averageCost =
      totalMaintenance === 0
        ? 0
        : (totalCost / totalMaintenance).toFixed(2);

    res.status(200).json({

      success: true,

      analytics: {

        totalMaintenance,

        completed,

        inProgress,

        scheduled,

        totalCost,

        averageCost,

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
// MONTHLY MAINTENANCE REPORT
// ======================================================

exports.monthlyMaintenanceReport = async (req, res) => {

  try {

    const report = await Maintenance.aggregate([
      {
        $group: {
          _id: {
            year: {
              $year: "$createdAt",
            },
            month: {
              $month: "$createdAt",
            },
          },
          totalMaintenance: {
            $sum: 1,
          },
          totalCost: {
            $sum: "$actualCost",
          },
        },
      },
      {
        $sort: {
          "_id.year": -1,
          "_id.month": -1,
        },
      },
    ]);

    res.status(200).json({

      success: true,

      report,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }
};

// ======================================================
// ALIASES FOR ROUTE COMPATIBILITY
// ======================================================

exports.getAllMaintenance = exports.getMaintenances;

// ======================================================
// GET VEHICLE MAINTENANCE HISTORY
// ======================================================

exports.getVehicleMaintenanceHistory = async (req, res) => {
  try {
    const maintenances = await Maintenance.find({
      vehicle: req.params.vehicleId,
    })
      .populate("vehicle")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: maintenances.length,
      maintenances,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// GET PENDING MAINTENANCE
// ======================================================

exports.getPendingMaintenance = async (req, res) => {
  try {
    const maintenances = await Maintenance.find({
      status: { $in: ["Scheduled", "In Progress"] },
    })
      .populate("vehicle")
      .sort({ scheduledDate: 1 });

    res.status(200).json({
      success: true,
      count: maintenances.length,
      maintenances,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};