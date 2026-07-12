const Expense = require("../models/Expense");
const Vehicle = require("../models/Vehicle");
const Trip = require("../models/Trip");

// =====================================================
// CREATE EXPENSE
// =====================================================

exports.createExpense = async (req, res) => {
  try {
    const {
      vehicle,
      trip,
      expenseType,
      amount,
      paymentMethod,
      vendor,
      invoiceNumber,
      description,
      expenseDate,
      remarks,
    } = req.body;

    if (!vehicle || !expenseType || !amount) {
      return res.status(400).json({
        success: false,
        message: "Vehicle, expense type and amount are required.",
      });
    }

    const vehicleExists = await Vehicle.findById(vehicle);

    if (!vehicleExists) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    if (trip) {
      const tripExists = await Trip.findById(trip);

      if (!tripExists) {
        return res.status(404).json({
          success: false,
          message: "Trip not found.",
        });
      }
    }

    const expense = await Expense.create({
      vehicle,
      trip,
      expenseType,
      amount,
      paymentMethod,
      vendor,
      invoiceNumber,
      description,
      expenseDate,
      remarks,
    });

    // Update vehicle maintenance cost (if applicable)
    if (
      expenseType === "Maintenance" ||
      expenseType === "Repair"
    ) {
      vehicleExists.totalMaintenanceCost += amount;
      await vehicleExists.save();
    }

    res.status(201).json({
      success: true,
      message: "Expense added successfully.",
      expense,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// =====================================================
// GET ALL EXPENSES
// =====================================================

exports.getAllExpenses = async (req, res) => {

  try {

    const expenses = await Expense.find()
      .populate(
        "vehicle",
        "registrationNumber vehicleName"
      )
      .populate(
        "trip",
        "source destination status"
      )
      .populate(
        "approvedBy",
        "name role"
      )
      .sort({
        expenseDate: -1,
      });

    res.status(200).json({

      success: true,

      totalExpenses: expenses.length,

      expenses,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// =====================================================
// GET EXPENSE BY ID
// =====================================================

exports.getExpenseById = async (req, res) => {

  try {

    const expense = await Expense.findById(req.params.id)
      .populate(
        "vehicle",
        "registrationNumber vehicleName vehicleType"
      )
      .populate(
        "trip",
        "source destination"
      )
      .populate(
        "approvedBy",
        "name role"
      );

    if (!expense) {

      return res.status(404).json({

        success: false,

        message: "Expense not found.",

      });

    }

    res.status(200).json({

      success: true,

      expense,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};
// =====================================================
// UPDATE EXPENSE
// =====================================================

exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    const {
      expenseType,
      amount,
      paymentMethod,
      vendor,
      invoiceNumber,
      description,
      expenseDate,
      remarks,
    } = req.body;

    expense.expenseType = expenseType || expense.expenseType;
    expense.amount = amount ?? expense.amount;
    expense.paymentMethod =
      paymentMethod || expense.paymentMethod;
    expense.vendor = vendor || expense.vendor;
    expense.invoiceNumber =
      invoiceNumber || expense.invoiceNumber;
    expense.description =
      description || expense.description;
    expense.expenseDate =
      expenseDate || expense.expenseDate;
    expense.remarks = remarks || expense.remarks;

    await expense.save();

    res.status(200).json({
      success: true,
      message: "Expense updated successfully.",
      expense,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// =====================================================
// DELETE EXPENSE
// =====================================================

exports.deleteExpense = async (req, res) => {

  try {

    const expense = await Expense.findById(req.params.id);

    if (!expense) {

      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });

    }

    await expense.deleteOne();

    res.status(200).json({

      success: true,

      message: "Expense deleted successfully.",

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// =====================================================
// APPROVE EXPENSE
// =====================================================

exports.approveExpense = async (req, res) => {

  try {

    const expense = await Expense.findById(req.params.id);

    if (!expense) {

      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });

    }

    if (expense.isApproved) {

      return res.status(400).json({
        success: false,
        message: "Expense already approved.",
      });

    }

    expense.isApproved = true;
    expense.approvedBy = req.user._id;

    await expense.save();

    res.status(200).json({

      success: true,

      message: "Expense approved successfully.",

      expense,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// =====================================================
// GET EXPENSES OF A VEHICLE
// =====================================================

exports.getVehicleExpenses = async (req, res) => {

  try {

    const vehicle = await Vehicle.findById(req.params.vehicleId);

    if (!vehicle) {

      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });

    }

    const expenses = await Expense.find({
      vehicle: req.params.vehicleId,
    }).sort({
      expenseDate: -1,
    });

    const totalExpense = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    res.status(200).json({

      success: true,

      vehicle: vehicle.vehicleName,

      totalExpense,

      totalRecords: expenses.length,

      expenses,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// =====================================================
// GET EXPENSES OF A TRIP
// =====================================================

exports.getTripExpenses = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found.",
      });
    }

    const expenses = await Expense.find({
      trip: req.params.tripId,
    }).sort({
      expenseDate: -1,
    });

    const totalExpense = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    res.status(200).json({
      success: true,
      totalExpense,
      totalRecords: expenses.length,
      expenses,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =====================================================
// EXPENSE ANALYTICS
// =====================================================

exports.expenseAnalytics = async (req, res) => {
  try {
    const totalExpenses = await Expense.countDocuments();

    const totalAmount = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const approvedExpenses = await Expense.countDocuments({ isApproved: true });

    const pendingExpenses = await Expense.countDocuments({ isApproved: false });

    res.status(200).json({
      success: true,
      analytics: {
        totalExpenses,
        totalAmount: totalAmount[0]?.total || 0,
        approvedExpenses,
        pendingExpenses,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =====================================================
// MONTHLY EXPENSE REPORT
// =====================================================

exports.monthlyExpenseReport = async (req, res) => {
  try {
    const report = await Expense.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$expenseDate" },
            month: { $month: "$expenseDate" },
          },
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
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

// =====================================================
// EXPENSE SUMMARY BY TYPE
// =====================================================

exports.expenseSummaryByType = async (req, res) => {
  try {
    const summary = await Expense.aggregate([
      {
        $group: {
          _id: "$expenseType",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    res.status(200).json({
      success: true,
      summary,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};