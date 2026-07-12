const mongoose = require("mongoose");

const maintenanceSchema = new mongoose.Schema(
  {
    // Vehicle
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },

    // Optional: Related Trip
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      default: null,
    },

    // Maintenance Type
    maintenanceType: {
      type: String,
      enum: [
        "Preventive",
        "Corrective",
        "Emergency",
        "Inspection",
        "Oil Change",
        "Tyre Replacement",
        "Engine Repair",
        "Brake Service",
        "Battery Replacement",
        "Other",
      ],
      required: true,
    },

    // Description
    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Workshop / Service Center
    serviceCenter: {
      type: String,
      required: true,
      trim: true,
    },

    // Mechanic Name
    mechanicName: {
      type: String,
      trim: true,
      default: "",
    },

    // Estimated Cost
    estimatedCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Actual Cost
    actualCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Odometer Reading
    odometerReading: {
      type: Number,
      required: true,
      min: 0,
    },

    // Maintenance Status
    status: {
      type: String,
      enum: [
        "Scheduled",
        "In Progress",
        "Completed",
        "Cancelled",
      ],
      default: "Scheduled",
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

    // Dates
    scheduledDate: {
      type: Date,
      required: true,
    },

    startDate: {
      type: Date,
    },

    completedDate: {
      type: Date,
    },

    // Invoice
    invoiceNumber: {
      type: String,
      trim: true,
      default: "",
    },

    // Warranty
    warrantyAvailable: {
      type: Boolean,
      default: false,
    },

    // Notes
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// =======================================
// Virtual Duration (Hours)
// =======================================

maintenanceSchema.virtual("duration").get(function () {
  if (!this.startDate || !this.completedDate) return 0;

  return (
    (this.completedDate - this.startDate) /
    (1000 * 60 * 60)
  );
});

// =======================================
// Virtual Cost Variance
// =======================================

maintenanceSchema.virtual("costVariance").get(function () {
  return this.actualCost - this.estimatedCost;
});

// =======================================
// Is Maintenance Delayed?
// =======================================

maintenanceSchema.virtual("isDelayed").get(function () {
  if (
    this.status === "Completed" ||
    this.status === "Cancelled"
  )
    return false;

  return new Date() > this.scheduledDate;
});

module.exports = mongoose.model(
  "Maintenance",
  maintenanceSchema
);