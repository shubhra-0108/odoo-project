const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver");
const Trip = require("../models/Trip");
const Order = require("../models/Order");
const Maintenance = require("../models/Maintenance");
const FuelLog = require("../models/FuelLog");
const Expense = require("../models/Expense");

// ======================================================
// DASHBOARD OVERVIEW
// ======================================================

exports.getDashboardOverview = async (req, res) => {
  try {

    const [
      totalVehicles,
      availableVehicles,
      activeVehicles,
      totalDrivers,
      availableDrivers,
      activeDrivers,
      totalTrips,
      activeTrips,
      completedTrips,
      totalOrders,
      pendingOrders
    ] = await Promise.all([

      Vehicle.countDocuments(),

      Vehicle.countDocuments({
        status: "Available",
      }),

      Vehicle.countDocuments({
        status: "On Trip",
      }),

      Driver.countDocuments(),

      Driver.countDocuments({
        status: "Available",
      }),

      Driver.countDocuments({
        status: "On Trip",
      }),

      Trip.countDocuments(),

      Trip.countDocuments({
        status: "Dispatched",
      }),

      Trip.countDocuments({
        status: "Completed",
      }),

      Order.countDocuments(),

      Order.countDocuments({
        status: "Pending",
      }),

    ]);

    res.status(200).json({

      success: true,

      overview: {

        vehicles: {
          total: totalVehicles,
          available: availableVehicles,
          onTrip: activeVehicles,
        },

        drivers: {
          total: totalDrivers,
          available: availableDrivers,
          onTrip: activeDrivers,
        },

        trips: {
          total: totalTrips,
          active: activeTrips,
          completed: completedTrips,
        },

        orders: {
          total: totalOrders,
          pending: pendingOrders,
        },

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
// AI SMART VEHICLE & DRIVER SUGGESTION
// ======================================================

exports.getAISuggestion = async (req, res) => {

  try {

    const { cargoWeight } = req.query;

    if (!cargoWeight) {

      return res.status(400).json({
        success: false,
        message: "cargoWeight is required.",
      });

    }

    const vehicle = await Vehicle.findOne({

      status: "Available",

      maxLoadCapacity: {
        $gte: Number(cargoWeight),
      },

    }).sort({
      maxLoadCapacity: 1,
    });

    const driver = await Driver.findOne({

      status: "Available",

      licenseExpiryDate: {
        $gt: new Date(),
      },

    }).sort({
      safetyScore: -1,
    });

    res.status(200).json({

      success: true,

      suggestion: {

        vehicle,

        driver,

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
// KPI SUMMARY
// ======================================================

exports.getKPI = async (req, res) => {

  try {

    const totalVehicles =
      await Vehicle.countDocuments();

    const activeVehicles =
      await Vehicle.countDocuments({
        status: "On Trip",
      });

    const utilization =
      totalVehicles === 0
        ? 0
        : (
            (activeVehicles / totalVehicles) *
            100
          ).toFixed(2);

    const totalTrips =
      await Trip.countDocuments();

    const completedTrips =
      await Trip.countDocuments({
        status: "Completed",
      });

    res.status(200).json({

      success: true,

      kpi: {

        vehicleUtilization:
          utilization + "%",

        totalTrips,

        completedTrips,

        completionRate:
          totalTrips === 0
            ? "0%"
            : (
                (completedTrips /
                  totalTrips) *
                100
              ).toFixed(2) + "%",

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
// ALERTS
// ======================================================

exports.getAlerts = async (req, res) => {
  try {

    const today = new Date();

    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);

    const licenseExpiryAlerts = await Driver.find({
      licenseExpiryDate: {
        $gte: today,
        $lte: next30Days,
      },
    }).select("name licenseNumber licenseExpiryDate");

    const maintenanceAlerts = await Maintenance.find({
      status: {
        $ne: "Completed",
      },
    })
      .populate(
        "vehicle",
        "vehicleName registrationNumber"
      )
      .sort({
        scheduledDate: 1,
      });

    res.status(200).json({
      success: true,
      alerts: {
        licenseExpiryAlerts,
        maintenanceAlerts,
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
// FLEET HEALTH
// ======================================================

exports.getFleetHealth = async (req, res) => {

  try {

    const totalVehicles =
      await Vehicle.countDocuments();

    const availableVehicles =
      await Vehicle.countDocuments({
        status: "Available",
      });

    const onTripVehicles =
      await Vehicle.countDocuments({
        status: "On Trip",
      });

    const maintenanceVehicles =
      await Vehicle.countDocuments({
        status: "In Shop",
      });

    const retiredVehicles =
      await Vehicle.countDocuments({
        status: "Retired",
      });

    res.status(200).json({

      success: true,

      fleetHealth: {
        totalVehicles,
        availableVehicles,
        onTripVehicles,
        maintenanceVehicles,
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

// ======================================================
// FUEL & EXPENSE ANALYTICS
// ======================================================

exports.getFuelExpenseAnalytics = async (req, res) => {

  try {

    const fuelLogs = await FuelLog.find();

    const expenses = await Expense.find();

    const totalFuelCost = fuelLogs.reduce(
      (sum, log) => sum + log.cost,
      0
    );

    const totalFuelConsumed = fuelLogs.reduce(
      (sum, log) => sum + log.liters,
      0
    );

    const totalExpense = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    res.status(200).json({

      success: true,

      analytics: {

        totalFuelLogs: fuelLogs.length,

        totalFuelConsumed,

        totalFuelCost,

        totalExpenses: expenses.length,

        totalExpense,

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
// MAINTENANCE ANALYTICS
// ======================================================

exports.getMaintenanceAnalytics = async (req, res) => {

  try {

    const totalMaintenance =
      await Maintenance.countDocuments();

    const pendingMaintenance =
      await Maintenance.countDocuments({
        status: "Pending",
      });

    const completedMaintenance =
      await Maintenance.countDocuments({
        status: "Completed",
      });

    const inProgressMaintenance =
      await Maintenance.countDocuments({
        status: "In Progress",
      });

    res.status(200).json({

      success: true,

      maintenance: {

        totalMaintenance,

        pendingMaintenance,

        completedMaintenance,

        inProgressMaintenance,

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
// ORDER ANALYTICS
// ======================================================

exports.getOrderAnalytics = async (req, res) => {
  try {

    const totalOrders = await Order.countDocuments();

    const pendingOrders = await Order.countDocuments({
      status: "Pending",
    });

    const assignedOrders = await Order.countDocuments({
      status: "Assigned",
    });

    const deliveredOrders = await Order.countDocuments({
      status: "Delivered",
    });

    const cancelledOrders = await Order.countDocuments({
      status: "Cancelled",
    });

    res.status(200).json({
      success: true,
      analytics: {
        totalOrders,
        pendingOrders,
        assignedOrders,
        deliveredOrders,
        cancelledOrders,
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
// TRIP ANALYTICS
// ======================================================

exports.getTripAnalytics = async (req, res) => {

  try {

    const trips = await Trip.find();

    const totalTrips = trips.length;

    const completedTrips = trips.filter(
      trip => trip.status === "Completed"
    ).length;

    const activeTrips = trips.filter(
      trip => trip.status === "Dispatched"
    ).length;

    const cancelledTrips = trips.filter(
      trip => trip.status === "Cancelled"
    ).length;

    const totalDistance = trips.reduce(
      (sum, trip) => sum + (trip.actualDistance || 0),
      0
    );

    res.status(200).json({

      success: true,

      analytics: {

        totalTrips,

        completedTrips,

        activeTrips,

        cancelledTrips,

        totalDistance,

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
// REVENUE ANALYTICS
// ======================================================

exports.getRevenueAnalytics = async (req, res) => {

  try {

    const trips = await Trip.find();

    const totalRevenue = trips.reduce(
      (sum, trip) => sum + (trip.revenue || 0),
      0
    );

    const totalOperationalCost = trips.reduce(
      (sum, trip) => sum + (trip.operationalCost || 0),
      0
    );

    const profit =
      totalRevenue - totalOperationalCost;

    res.status(200).json({

      success: true,

      analytics: {

        totalRevenue,

        totalOperationalCost,

        profit,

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
// COMPLETE DASHBOARD STATS
// ======================================================

exports.getDashboardStats = async (req, res) => {

  try {

    const [
      vehicles,
      drivers,
      trips,
      orders,
      maintenance,
      fuelLogs,
      expenses,
    ] = await Promise.all([

      Vehicle.countDocuments(),

      Driver.countDocuments(),

      Trip.countDocuments(),

      Order.countDocuments(),

      Maintenance.countDocuments(),

      FuelLog.countDocuments(),

      Expense.countDocuments(),

    ]);

    res.status(200).json({

      success: true,

      stats: {

        vehicles,

        drivers,

        trips,

        orders,

        maintenance,

        fuelLogs,

        expenses,

      },

      generatedAt: new Date(),

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};