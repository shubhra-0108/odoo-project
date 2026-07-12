const express = require("express");
const router = express.Router();

const {
  createMaintenance,
  getAllMaintenance,
  getMaintenanceById,
  updateMaintenance,
  deleteMaintenance,
  startMaintenance,
  completeMaintenance,
  getVehicleMaintenanceHistory,
  getPendingMaintenance,
  maintenanceAnalytics,
} = require("../controllers/maintenanceController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// MAINTENANCE CRUD
// ======================================================

// Create Maintenance Request
router.post(
  "/",
  protect,
  authorize("Admin", "Fleet Manager"),
  createMaintenance
);

// Get All Maintenance Records
router.get(
  "/",
  protect,
  getAllMaintenance
);

// Get Maintenance By ID
router.get(
  "/:id",
  protect,
  getMaintenanceById
);

// Update Maintenance
router.put(
  "/:id",
  protect,
  authorize("Admin", "Fleet Manager"),
  updateMaintenance
);

// Delete Maintenance Record
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteMaintenance
);

// ======================================================
// MAINTENANCE OPERATIONS
// ======================================================

// Start Maintenance
router.put(
  "/:id/start",
  protect,
  authorize("Admin", "Fleet Manager"),
  startMaintenance
);

// Complete Maintenance
router.put(
  "/:id/complete",
  protect,
  authorize("Admin", "Fleet Manager"),
  completeMaintenance
);

// ======================================================
// VEHICLE MAINTENANCE
// ======================================================

// Maintenance History of a Vehicle
router.get(
  "/vehicle/:vehicleId",
  protect,
  getVehicleMaintenanceHistory
);

// Pending Maintenance
router.get(
  "/status/pending",
  protect,
  getPendingMaintenance
);

// ======================================================
// ANALYTICS
// ======================================================

// Maintenance Analytics
router.get(
  "/analytics/overview",
  protect,
  authorize("Admin", "Fleet Manager"),
  maintenanceAnalytics
);

module.exports = router;