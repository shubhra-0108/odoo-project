const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema(
  {
    // Linked User Account
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    // Driver Name
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // Contact Number
    contactNumber: {
      type: String,
      required: true,
      trim: true,
      match: [/^[0-9]{10}$/, "Invalid mobile number"],
    },

    // Emergency Contact
    emergencyContact: {
      type: String,
      trim: true,
      match: [/^[0-9]{10}$/, "Invalid emergency contact"],
    },

    // Driving License
    licenseNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },

    // License Type
    licenseCategory: {
      type: String,
      enum: ["LMV", "HMV", "MCWG", "Transport"],
      required: true,
    },

    // License Expiry
    licenseExpiryDate: {
      type: Date,
      required: true,
    },

    // Driver Status
    status: {
      type: String,
      enum: [
        "Available",
        "On Trip",
        "Off Duty",
        "Suspended",
      ],
      default: "Available",
      index: true,
    },

    // Safety
    safetyScore: {
      type: Number,
      default: 100,
      min: 0,
      max: 100,
    },

    accidentCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    trafficViolations: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Experience
    yearsOfExperience: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Performance
    rating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },

    performanceScore: {
      type: Number,
      default: 100,
      min: 0,
      max: 100,
    },

    // Statistics
    totalTrips: {
      type: Number,
      default: 0,
      min: 0,
    },

    successfulTrips: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalDistance: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalRevenueGenerated: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalFuelSaved: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Availability
    availableFrom: {
      type: Date,
      default: Date.now,
    },

    // Remarks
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

// ===============================
// Virtuals
// ===============================

// License Expired
driverSchema.virtual("licenseExpired").get(function () {
  return this.licenseExpiryDate < new Date();
});

// Success Rate
driverSchema.virtual("successRate").get(function () {
  if (this.totalTrips === 0) return 0;

  return (
    (this.successfulTrips / this.totalTrips) * 100
  ).toFixed(2);
});

// ===============================
// Middleware
// ===============================

// Suspend if license expired
driverSchema.pre("save", function (next) {

  if (this.licenseExpiryDate < new Date()) {
    this.status = "Suspended";
  }

  next();

});

module.exports = mongoose.model("Driver", driverSchema);