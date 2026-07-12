const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    // Registration Number (Unique)
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    // Vehicle Name
    vehicleName: {
      type: String,
      required: true,
      trim: true,
    },

    // Model
    model: {
      type: String,
      required: true,
      trim: true,
    },

    // Vehicle Type
    vehicleType: {
      type: String,
      enum: ["Truck", "Van", "Mini Truck", "Pickup", "Trailer"],
      required: true,
    },

    // Maximum Capacity (KG)
    maxLoadCapacity: {
      type: Number,
      required: true,
      min: 1,
    },

    // Current Odometer
    odometer: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Purchase Cost
    acquisitionCost: {
      type: Number,
      required: true,
      min: 0,
    },

    // Vehicle Status
    status: {
      type: String,
      enum: [
        "Available",
        "On Trip",
        "In Shop",
        "Retired"
      ],
      default: "Available",
    },

    // -------- Analytics --------

    totalTrips: {
      type: Number,
      default: 0,
    },

    totalDistance: {
      type: Number,
      default: 0,
    },

    totalFuelConsumed: {
      type: Number,
      default: 0,
    },

    totalFuelCost: {
      type: Number,
      default: 0,
    },

    totalMaintenanceCost: {
      type: Number,
      default: 0,
    },

    totalRevenue: {
      type: Number,
      default: 0,
    },

    averageFuelEfficiency: {
      type: Number,
      default: 0,
    },

    lastMaintenanceDate: {
      type: Date,
    },

    nextMaintenanceDue: {
      type: Number,
      default: 10000, // next service after every 10,000 km
    },
  },
  {
    timestamps: true,
  }
);

// Virtual: Total Operational Cost
vehicleSchema.virtual("operationalCost").get(function () {
  return this.totalFuelCost + this.totalMaintenanceCost;
});

// Virtual: ROI
vehicleSchema.virtual("roi").get(function () {
  if (this.acquisitionCost === 0) return 0;

  return (
    ((this.totalRevenue -
      (this.totalFuelCost + this.totalMaintenanceCost)) /
      this.acquisitionCost) *
    100
  );
});

// Alert if maintenance is due
vehicleSchema.virtual("maintenanceDue").get(function () {
  return this.odometer >= this.nextMaintenanceDue;
});

module.exports = mongoose.model("Vehicle", vehicleSchema);