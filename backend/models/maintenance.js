const mongoose = require("mongoose");

const maintenanceSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },

    issue: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    maintenanceType: {
      type: String,
      enum: [
        "Oil Change",
        "Engine Repair",
        "Tyre Replacement",
        "Battery Replacement",
        "General Service",
        "Other",
      ],
      required: true,
    },

    estimatedCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    actualCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    },

    startDate: {
      type: Date,
      default: Date.now,
    },

    completionDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Maintenance", maintenanceSchema);