const Order = require("../models/Order");
const Trip = require("../models/Trip");
const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver");

// =====================================================
// CREATE ORDER
// =====================================================

exports.createOrder = async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      source,
      destination,
      cargoType,
      cargoWeight,
      estimatedDistance,
      estimatedCost,
      priority,
      pickupDate,
      expectedDeliveryDate,
      remarks,
    } = req.body;

    // Required Field Validation
    if (
      !customerName ||
      !customerPhone ||
      !source ||
      !destination ||
      !cargoType ||
      !cargoWeight ||
      !estimatedDistance ||
      !estimatedCost ||
      !pickupDate ||
      !expectedDeliveryDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    if (cargoWeight <= 0) {
      return res.status(400).json({
        success: false,
        message: "Cargo weight must be greater than zero.",
      });
    }

    const order = await Order.create({
      customerName,
      customerPhone,
      customerEmail,
      source,
      destination,
      cargoType,
      cargoWeight,
      estimatedDistance,
      estimatedCost,
      priority,
      pickupDate,
      expectedDeliveryDate,
      remarks,
      status: "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =====================================================
// GET ALL ORDERS
// =====================================================

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate({
        path: "trip",
        populate: [
          {
            path: "vehicle",
            select: "registrationNumber vehicleName vehicleType",
          },
          {
            path: "driver",
            select: "name contactNumber safetyScore",
          },
        ],
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalOrders: orders.length,
      orders,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =====================================================
// GET SINGLE ORDER
// =====================================================

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate({
      path: "trip",
      populate: [
        {
          path: "vehicle",
          select:
            "registrationNumber vehicleName vehicleType status",
        },
        {
          path: "driver",
          select:
            "name contactNumber safetyScore rating",
        },
      ],
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
// =====================================================
// UPDATE ORDER
// =====================================================

exports.updateOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Prevent updating completed/cancelled orders
    if (
      order.status === "Delivered" ||
      order.status === "Cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: `Cannot update a ${order.status} order.`,
      });
    }

    Object.assign(order, req.body);

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order updated successfully.",
      order,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// =====================================================
// CANCEL ORDER
// =====================================================

exports.cancelOrder = async (req, res) => {

  try {

    const order = await Order.findById(req.params.id);

    if (!order) {

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });

    }

    if (order.status === "Delivered") {

      return res.status(400).json({
        success: false,
        message: "Delivered order cannot be cancelled.",
      });

    }

    order.status = "Cancelled";

    await order.save();

    res.status(200).json({

      success: true,

      message: "Order cancelled successfully.",

      order,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// =====================================================
// ASSIGN TRIP TO ORDER (SMART ASSIGNMENT)
// =====================================================

exports.assignTripToOrder = async (req, res) => {

  try {

    const order = await Order.findById(req.params.id);

    if (!order) {

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });

    }

    if (order.trip) {

      return res.status(400).json({
        success: false,
        message: "Trip already assigned to this order.",
      });

    }

    // Find Best Available Vehicle
    const vehicle = await Vehicle.findOne({
      status: "Available",
      maxLoadCapacity: {
        $gte: order.cargoWeight,
      },
    }).sort({
      maxLoadCapacity: 1,
    });

    if (!vehicle) {

      return res.status(400).json({
        success: false,
        message: "No suitable vehicle available.",
      });

    }

    // Find Best Driver
    const driver = await Driver.findOne({
      status: "Available",
      licenseExpiryDate: {
        $gt: new Date(),
      },
    }).sort({
      safetyScore: -1,
    });

    if (!driver) {

      return res.status(400).json({
        success: false,
        message: "No available driver found.",
      });

    }

    // Create Trip
    const trip = await Trip.create({

      vehicle: vehicle._id,

      driver: driver._id,

      source: order.source,

      destination: order.destination,

      cargoWeight: order.cargoWeight,

      plannedDistance: order.estimatedDistance,

      status: "Dispatched",

      dispatchTime: new Date(),

    });

    // Update Vehicle
    vehicle.status = "On Trip";

    // Update Driver
    driver.status = "On Trip";

    // Update Order
    order.trip = trip._id;
    order.status = "Assigned";

    await vehicle.save();
    await driver.save();
    await trip.save();
    await order.save();

    res.status(200).json({

      success: true,

      message:
        "Smart assignment completed successfully.",

      order,

      trip,

      vehicle,

      driver,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};
// ======================================================
// MARK ORDER AS DELIVERED
// ======================================================

exports.markOrderDelivered = async (req, res) => {
  try {

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.status = "Delivered";
    order.deliveredAt = new Date();

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order delivered successfully",
      data: order,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// GET PENDING ORDERS
// ======================================================

exports.getPendingOrders = async (req, res) => {
  try {

    const orders = await Order.find({
      status: "Pending",
    })
      .populate("trip")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// GET ORDERS BY STATUS
// ======================================================

exports.getOrdersByStatus = async (req, res) => {
  try {

    const { status } = req.params;

    const orders = await Order.find({
      status,
    })
      .populate("trip")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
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

exports.orderAnalytics = async (req, res) => {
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

    const totalRevenue = await Order.aggregate([
      {
        $group: {
          _id: null,
          revenue: {
            $sum: "$estimatedRevenue",
          },
        },
      },
    ]);

    res.status(200).json({

      success: true,

      analytics: {

        totalOrders,

        pendingOrders,

        assignedOrders,

        deliveredOrders,

        cancelledOrders,

        totalRevenue:
          totalRevenue.length > 0
            ? totalRevenue[0].revenue
            : 0,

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
// MONTHLY ORDER REPORT
// ======================================================

exports.monthlyOrderReport = async (req, res) => {
  try {

    const report = await Order.aggregate([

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

          totalOrders: {
            $sum: 1,
          },

          deliveredOrders: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Delivered"] },
                1,
                0,
              ],
            },
          },

          cancelledOrders: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Cancelled"] },
                1,
                0,
              ],
            },
          },

          revenue: {
            $sum: "$estimatedRevenue",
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

exports.deleteOrder = exports.cancelOrder;
exports.assignOrder = exports.assignTripToOrder;
exports.getOrderAnalytics = exports.orderAnalytics;