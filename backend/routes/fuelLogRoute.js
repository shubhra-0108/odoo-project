const express = require("express");
const router = express.Router();

const {
  createFuelLog,
  getAllFuelLogs,
  getFuelLogById,
  updateFuelLog,
  deleteFuelLog,
  getVehicleFuelLogs,
  getTripFuelLogs,
  fuelAnalytics,
  monthlyFuelReport,
  vehicleMileageReport,
  fuelCostSummary,
} = require("../controllers/fuelLogController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// FUEL LOG CRUD
// ======================================================

// Create Fuel Log
router.post(
  "/",
  protect,
  authorize("Admin", "Fleet Manager"),
  createFuelLog
);

// Get All Fuel Logs
router.get(
  "/",
  protect,
  getAllFuelLogs
);

// Get Fuel Log By ID
router.get(
  "/:id",
  protect,
  getFuelLogById
);

// Update Fuel Log
router.put(
  "/:id",
  protect,
  authorize("Admin", "Fleet Manager"),
  updateFuelLog
);

// Delete Fuel Log
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteFuelLog
);

// ======================================================
// VEHICLE & TRIP FUEL LOGS
// ======================================================

// Fuel Logs of a Vehicle
router.get(
  "/vehicle/:vehicleId",
  protect,
  getVehicleFuelLogs
);

// Fuel Logs of a Trip
router.get(
  "/trip/:tripId",
  protect,
  getTripFuelLogs
);

// ======================================================
// ANALYTICS
// ======================================================

// Overall Fuel Analytics
router.get(
  "/analytics/overview",
  protect,
  authorize("Admin", "Fleet Manager", "Financial Analyst"),
  fuelAnalytics
);

// Monthly Fuel Report
router.get(
  "/analytics/monthly",
  protect,
  authorize("Admin", "Fleet Manager", "Financial Analyst"),
  monthlyFuelReport
);

// Vehicle Mileage Report
router.get(
  "/analytics/mileage/:vehicleId",
  protect,
  authorize("Admin", "Fleet Manager"),
  vehicleMileageReport
);

// Fuel Cost Summary
router.get(
  "/analytics/cost-summary",
  protect,
  authorize("Admin", "Fleet Manager", "Financial Analyst"),
  fuelCostSummary
);

module.exports = router;