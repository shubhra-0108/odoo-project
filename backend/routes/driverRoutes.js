const express = require("express");
const router = express.Router();

const {
  createDriver,
  getDrivers,
  getDriverById,
  updateDriver,
  deleteDriver,
  updateDriverStatus,
  getAvailableDrivers,
  getTopDrivers,
  getDriverStatistics,
} = require("../controllers/driverController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// DRIVER CRUD
// ======================================================

// Create Driver
router.post(
  "/",
  protect,
  authorize("Admin", "Fleet Manager"),
  createDriver
);

// Get All Drivers
router.get(
  "/",
  protect,
  getDrivers
);

// Get Driver By ID
router.get(
  "/:id",
  protect,
  getDriverById
);

// Update Driver
router.put(
  "/:id",
  protect,
  authorize("Admin", "Fleet Manager"),
  updateDriver
);

// Delete Driver
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteDriver
);

// ======================================================
// DRIVER STATUS
// ======================================================

// Update Driver Status
router.put(
  "/:id/status",
  protect,
  authorize("Admin", "Fleet Manager"),
  updateDriverStatus
);

// ======================================================
// DRIVER ANALYTICS
// ======================================================

// Available Drivers
router.get(
  "/available/list",
  protect,
  getAvailableDrivers
);

// Top Rated / Safest Drivers
router.get(
  "/top/list",
  protect,
  getTopDrivers
);

// Driver Statistics
router.get(
  "/statistics/overview",
  protect,
  authorize("Admin", "Fleet Manager"),
  getDriverStatistics
);

module.exports = router;