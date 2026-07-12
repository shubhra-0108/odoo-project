const express = require("express");
const router = express.Router();

const {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  sendToMaintenance,
  completeMaintenance,
  getAvailableVehicles,
  getUtilization,
  getVehicleStatistics,
} = require("../controllers/vehicleController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// VEHICLE CRUD
// ======================================================

// Create Vehicle
router.post(
  "/",
  protect,
  authorize("Admin", "Fleet Manager"),
  createVehicle
);

// Get All Vehicles
router.get(
  "/",
  protect,
  getVehicles
);

// Get Vehicle By ID
router.get(
  "/:id",
  protect,
  getVehicleById
);

// Update Vehicle
router.put(
  "/:id",
  protect,
  authorize("Admin", "Fleet Manager"),
  updateVehicle
);

// Delete Vehicle
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteVehicle
);

// ======================================================
// MAINTENANCE
// ======================================================

// Send Vehicle to Maintenance
router.put(
  "/:id/maintenance/start",
  protect,
  authorize("Admin", "Fleet Manager"),
  sendToMaintenance
);

// Complete Maintenance
router.put(
  "/:id/maintenance/complete",
  protect,
  authorize("Admin", "Fleet Manager"),
  completeMaintenance
);

// ======================================================
// VEHICLE STATUS
// ======================================================

// Get Available Vehicles
router.get(
  "/available/list",
  protect,
  getAvailableVehicles
);

// ======================================================
// ANALYTICS
// ======================================================

// Vehicle Utilization
router.get(
  "/analytics/utilization",
  protect,
  authorize("Admin", "Fleet Manager"),
  getUtilization
);

// Vehicle Statistics
router.get(
  "/analytics/statistics",
  protect,
  authorize("Admin", "Fleet Manager"),
  getVehicleStatistics
);

module.exports = router;