const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    // Customer Details
    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerPhone: {
      type: String,
      required: true,
      match: [/^[0-9]{10}$/, "Invalid mobile number"],
    },

    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    // Pickup & Delivery
    source: {
      type: String,
      required: true,
      trim: true,
    },

    destination: {
      type: String,
      required: true,
      trim: true,
    },

    // Cargo Details
    cargoType: {
      type: String,
      enum: [
        "Electronics",
        "Furniture",
        "Food",
        "Medicine",
        "Clothing",
        "Industrial",
        "Fragile",
        "Other",
      ],
      required: true,
    },

    cargoWeight: {
      type: Number,
      required: true,
      min: 0,
    },

    // Financials
    estimatedDistance: {
      type: Number,
      required: true,
      min: 0,
    },

    estimatedCost: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentStatus: {
      type: String,
      enum: [
        "Pending",
        "Paid",
        "Partial",
      ],
      default: "Pending",
    },

    // Priority
    priority: {
      type: String,
      enum: [
        "Low",
        "Medium",
        "High",
        "Critical",
      ],
      default: "Medium",
    },

    // Order Status
    status: {
      type: String,
      enum: [
        "Pending",
        "Assigned",
        "In Transit",
        "Delivered",
        "Cancelled",
      ],
      default: "Pending",
    },

    // Linked Trip
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      default: null,
    },

    // Delivery Schedule
    pickupDate: {
      type: Date,
      required: true,
    },

    expectedDeliveryDate: {
      type: Date,
      required: true,
    },

    deliveredAt: {
      type: Date,
      default: null,
    },

    remarks: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);

// ==========================
// Virtual
// ==========================

orderSchema.virtual("isDelivered").get(function () {
  return this.status === "Delivered";
});

orderSchema.virtual("isLate").get(function () {
  if (this.status === "Delivered") return false;
  return new Date() > this.expectedDeliveryDate;
});

// ==========================
// Indexes
// ==========================

orderSchema.index({ status: 1 });

orderSchema.index({ pickupDate: 1 });

orderSchema.index({ customerPhone: 1 });

module.exports = mongoose.model("Order", orderSchema);