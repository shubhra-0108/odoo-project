const express = require("express");
const router = express.Router();

const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  assignOrder,
  markOrderDelivered,
  getPendingOrders,
  getOrderAnalytics,
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// ORDER CRUD
// ======================================================

// Create Order
router.post(
  "/",
  protect,
  authorize("Admin", "Fleet Manager"),
  createOrder
);

// Get All Orders
router.get(
  "/",
  protect,
  getAllOrders
);

// Get Single Order
router.get(
  "/:id",
  protect,
  getOrderById
);

// Update Order
router.put(
  "/:id",
  protect,
  authorize("Admin", "Fleet Manager"),
  updateOrder
);

// Delete Order
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  deleteOrder
);

// ======================================================
// ORDER OPERATIONS
// ======================================================

// Assign Order to Trip
router.put(
  "/:id/assign",
  protect,
  authorize("Admin", "Fleet Manager"),
  assignOrder
);

// Mark Order Delivered
router.put(
  "/:id/deliver",
  protect,
  authorize("Admin", "Fleet Manager"),
  markOrderDelivered
);

// ======================================================
// ORDER ANALYTICS
// ======================================================

// Pending Orders
router.get(
  "/pending/list",
  protect,
  getPendingOrders
);

// Order Analytics
router.get(
  "/analytics/overview",
  protect,
  authorize("Admin", "Fleet Manager"),
  getOrderAnalytics
);

module.exports = router;