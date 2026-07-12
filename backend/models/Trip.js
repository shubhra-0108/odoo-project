const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
  {
    // Vehicle Reference
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },

    // Driver Reference
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      required: true,
    },

    // Route Details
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

    // Cargo
    cargoWeight: {
      type: Number,
      required: true,
      min: 1,
    },

    // Distance
    plannedDistance: {
      type: Number,
      required: true,
      min: 1,
    },

    actualDistance: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Fuel
    fuelUsed: {
      type: Number,
      default: 0,
      min: 0,
    },

    fuelEfficiency: {
      type: Number,
      default: 0,
    },

    // Financials
    revenue: {
      type: Number,
      default: 0,
      min: 0,
    },

    fuelCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    maintenanceCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    operationalCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Vehicle Reading
    startOdometer: {
      type: Number,
      default: 0,
    },

    endOdometer: {
      type: Number,
      default: 0,
    },

    // Safety
    isSafe: {
      type: Boolean,
      default: true,
    },

    // Status
    status: {
      type: String,
      enum: [
        "Draft",
        "Dispatched",
        "Completed",
        "Cancelled",
      ],
      default: "Draft",
    },

    // Time Tracking
    dispatchTime: {
      type: Date,
      default: Date.now,
    },

    completionTime: Date,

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

// ----------------------------
// Virtual Profit
// ----------------------------
tripSchema.virtual("profit").get(function () {
  return this.revenue - this.operationalCost;
});

// ----------------------------
// Virtual Delay
// ----------------------------
tripSchema.virtual("tripDuration").get(function () {
  if (!this.completionTime) return 0;

  return (
    (this.completionTime - this.dispatchTime) /
    (1000 * 60 * 60)
  );
});

// ----------------------------
// Auto Calculate Operational Cost
// ----------------------------
tripSchema.pre("save", function (next) {
  this.operationalCost =
    this.fuelCost +
    this.maintenanceCost;

  if (
    this.actualDistance > 0 &&
    this.fuelUsed > 0
  ) {
    this.fuelEfficiency =
      this.actualDistance /
      this.fuelUsed;
  }

  next();
});

module.exports = mongoose.model("Trip", tripSchema);