const express = require("express");
const router = express.Router();

const {
  createTrip,
  smartAssignTrip,
  completeTrip,
  getAllTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  getActiveTrips,
  getCompletedTrips,
  getTripAnalytics,
} = require("../controllers/tripController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// TRIP CRUD
// ======================================================

// Create Trip (Manual Dispatch)
router.post(
  "/",
  protect,
  authorize("Admin", "Fleet Manager"),
  createTrip
);

// Get All Trips
router.get(
  "/",
  protect,
  getAllTrips
);

// Get Trip By ID
router.get(
  "/:id",
  protect,
  getTripById
);

// Update Trip
router.put(
  "/:id",
  protect,
  authorize("Admin", "Fleet Manager"),
  updateTrip
);

// Delete Trip
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteTrip
);

// ======================================================
// SMART DISPATCH
// ======================================================

// AI Smart Vehicle & Driver Assignment
router.post(
  "/smart-dispatch",
  protect,
  authorize("Admin", "Fleet Manager"),
  smartAssignTrip
);

// ======================================================
// COMPLETE TRIP
// ======================================================

router.put(
  "/:id/complete",
  protect,
  authorize("Admin", "Fleet Manager"),
  completeTrip
);

// ======================================================
// TRIP FILTERS
// ======================================================

// Active Trips
router.get(
  "/status/active",
  protect,
  getActiveTrips
);

// Completed Trips
router.get(
  "/status/completed",
  protect,
  getCompletedTrips
);

// ======================================================
// ANALYTICS
// ======================================================

// Trip Analytics
router.get(
  "/analytics/overview",
  protect,
  authorize("Admin", "Fleet Manager"),
  getTripAnalytics
);

module.exports = router;