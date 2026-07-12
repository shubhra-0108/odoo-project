const express = require("express");
const router = express.Router();

const {
  createExpense,
  getAllExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  approveExpense,
  getVehicleExpenses,
  getTripExpenses,
  expenseAnalytics,
  monthlyExpenseReport,
  expenseSummaryByType,
} = require("../controllers/expenseController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// EXPENSE CRUD
// ======================================================

// Create Expense
router.post(
  "/",
  protect,
  authorize("Admin", "Fleet Manager", "Financial Analyst"),
  createExpense
);

// Get All Expenses
router.get(
  "/",
  protect,
  getAllExpenses
);

// Get Expense By ID
router.get(
  "/:id",
  protect,
  getExpenseById
);

// Update Expense
router.put(
  "/:id",
  protect,
  authorize("Admin", "Fleet Manager", "Financial Analyst"),
  updateExpense
);

// Delete Expense
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteExpense
);

// ======================================================
// APPROVAL
// ======================================================

// Approve Expense
router.put(
  "/:id/approve",
  protect,
  authorize("Admin", "Financial Analyst"),
  approveExpense
);

// ======================================================
// VEHICLE / TRIP EXPENSES
// ======================================================

// Vehicle Expenses
router.get(
  "/vehicle/:vehicleId",
  protect,
  getVehicleExpenses
);

// Trip Expenses
router.get(
  "/trip/:tripId",
  protect,
  getTripExpenses
);

// ======================================================
// ANALYTICS
// ======================================================

// Expense Analytics
router.get(
  "/analytics/overview",
  protect,
  authorize("Admin", "Financial Analyst", "Fleet Manager"),
  expenseAnalytics
);

// Monthly Expense Report
router.get(
  "/analytics/monthly",
  protect,
  authorize("Admin", "Financial Analyst"),
  monthlyExpenseReport
);

// Expense Summary By Type
router.get(
  "/analytics/type-summary",
  protect,
  authorize("Admin", "Financial Analyst"),
  expenseSummaryByType
);

module.exports = router;