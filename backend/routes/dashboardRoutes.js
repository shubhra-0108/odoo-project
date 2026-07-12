const express = require("express");
const router = express.Router();

const {
  getDashboardOverview,
  getAISuggestion,
  getKPI,
  getAlerts,
  getFleetHealth,
  getFuelExpenseAnalytics,
  getMaintenanceAnalytics,
  getOrderAnalytics,
  getTripAnalytics,
  getRevenueAnalytics,
  getDashboardStats,
} = require("../controllers/dashboarController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// DASHBOARD OVERVIEW
// ======================================================

router.get(
  "/overview",
  protect,
  authorize("Admin", "Fleet Manager"),
  getDashboardOverview
);

// ======================================================
// AI SMART SUGGESTION
// Example:
// /api/dashboard/ai-suggestion?cargoWeight=1500
// ======================================================

router.get(
  "/ai-suggestion",
  protect,
  authorize("Admin", "Fleet Manager"),
  getAISuggestion
);

// ======================================================
// KPI
// ======================================================

router.get(
  "/kpi",
  protect,
  authorize("Admin", "Fleet Manager"),
  getKPI
);

// ======================================================
// ALERTS
// ======================================================

router.get(
  "/alerts",
  protect,
  authorize("Admin", "Fleet Manager", "Safety Officer"),
  getAlerts
);

// ======================================================
// FLEET HEALTH
// ======================================================

router.get(
  "/fleet-health",
  protect,
  authorize("Admin", "Fleet Manager"),
  getFleetHealth
);

// ======================================================
// FUEL & EXPENSE ANALYTICS
// ======================================================

router.get(
  "/fuel-expense",
  protect,
  authorize("Admin", "Fleet Manager", "Financial Analyst"),
  getFuelExpenseAnalytics
);

// ======================================================
// MAINTENANCE ANALYTICS
// ======================================================

router.get(
  "/maintenance",
  protect,
  authorize("Admin", "Fleet Manager"),
  getMaintenanceAnalytics
);

// ======================================================
// ORDER ANALYTICS
// ======================================================

router.get(
  "/orders",
  protect,
  authorize("Admin", "Fleet Manager"),
  getOrderAnalytics
);

// ======================================================
// TRIP ANALYTICS
// ======================================================

router.get(
  "/trips",
  protect,
  authorize("Admin", "Fleet Manager"),
  getTripAnalytics
);

// ======================================================
// REVENUE ANALYTICS
// ======================================================

router.get(
  "/revenue",
  protect,
  authorize("Admin", "Financial Analyst"),
  getRevenueAnalytics
);

// ======================================================
// COMPLETE DASHBOARD STATS
// ======================================================

router.get(
  "/stats",
  protect,
  authorize("Admin", "Fleet Manager"),
  getDashboardStats
);

module.exports = router;