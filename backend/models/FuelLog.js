const mongoose = require("mongoose");

const fuelLogSchema = new mongoose.Schema(
  {
    // Related Vehicle
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
      index: true,
    },

    // Related Trip (Optional)
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      default: null,
      index: true,
    },

    // Driver (Optional)
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      default: null,
    },

    // Fuel Quantity
    liters: {
      type: Number,
      required: true,
      min: 0,
    },

    // Total Cost
    cost: {
      type: Number,
      required: true,
      min: 0,
    },

    // Price Per Liter
    pricePerLiter: {
      type: Number,
      min: 0,
    },

    // Fuel Type
    fuelType: {
      type: String,
      enum: [
        "Petrol",
        "Diesel",
        "CNG",
        "Electric",
        "Other",
      ],
      default: "Diesel",
    },

    // Odometer Reading
    odometerReading: {
      type: Number,
      required: true,
      min: 0,
    },

    // Fuel Station
    fuelStation: {
      type: String,
      trim: true,
      default: "",
    },

    // Location
    location: {
      type: String,
      trim: true,
      default: "",
    },

    // Payment Mode
    paymentMethod: {
      type: String,
      enum: [
        "Cash",
        "Card",
        "UPI",
        "Fleet Card",
        "Bank Transfer",
      ],
      default: "Cash",
    },

    // Bill Number
    receiptNumber: {
      type: String,
      trim: true,
      default: "",
    },

    // Fuel Date
    fuelDate: {
      type: Date,
      default: Date.now,
      index: true,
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

// ======================================
// Auto Calculate Price Per Liter
// ======================================

fuelLogSchema.pre("save", function (next) {

  if (
    this.liters > 0 &&
    (!this.pricePerLiter || this.pricePerLiter === 0)
  ) {
    this.pricePerLiter = Number(
      (this.cost / this.liters).toFixed(2)
    );
  }

  next();

});

// ======================================
// Virtual
// ======================================

fuelLogSchema.virtual("isHighCost").get(function () {
  return this.cost >= 10000;
});

// ======================================
// Indexes
// ======================================

fuelLogSchema.index({
  vehicle: 1,
  fuelDate: -1,
});

fuelLogSchema.index({
  driver: 1,
  fuelDate: -1,
});

module.exports = mongoose.model(
  "FuelLog",
  fuelLogSchema
);