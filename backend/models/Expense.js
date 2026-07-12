const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    // Related Vehicle
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
      index: true,
    },

    // Optional Related Trip
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      default: null,
      index: true,
    },

    // Expense Category
    expenseType: {
      type: String,
      enum: [
        "Fuel",
        "Maintenance",
        "Repair",
        "Insurance",
        "Parking",
        "Toll",
        "Cleaning",
        "Salary",
        "Permit",
        "Tax",
        "Fine",
        "Other",
      ],
      required: true,
      index: true,
    },

    // Amount
    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Payment Mode
    paymentMethod: {
      type: String,
      enum: [
        "Cash",
        "Card",
        "UPI",
        "Bank Transfer",
        "Cheque",
      ],
      default: "Cash",
    },

    // Vendor / Service Provider
    vendor: {
      type: String,
      trim: true,
      default: "",
    },

    // Invoice
    invoiceNumber: {
      type: String,
      trim: true,
      default: "",
    },

    // Description
    description: {
      type: String,
      trim: true,
      default: "",
    },

    // Expense Date
    expenseDate: {
      type: Date,
      default: Date.now,
      index: true,
    },

    // Approved
    isApproved: {
      type: Boolean,
      default: false,
    },

    // Approved By
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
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

// =============================
// Virtual
// =============================

expenseSchema.virtual("isLargeExpense").get(function () {
  return this.amount >= 10000;
});

// =============================
// Indexes
// =============================

expenseSchema.index({
  vehicle: 1,
  expenseDate: -1,
});

expenseSchema.index({
  expenseType: 1,
  expenseDate: -1,
});

module.exports = mongoose.model("Expense", expenseSchema);