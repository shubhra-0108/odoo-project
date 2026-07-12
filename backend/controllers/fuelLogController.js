const FuelLog = require("../models/FuelLog");
const Vehicle = require("../models/Vehicle");
const Trip = require("../models/Trip");

// ======================================================
// CREATE FUEL LOG
// ======================================================

exports.createFuelLog = async (req, res) => {
  try {
    const {
      vehicle,
      trip,
      liters,
      cost,
      fuelDate,
      fuelStation,
      odometerReading,
    } = req.body;

    // Required Validation
    if (!vehicle || !liters || !cost || !odometerReading) {
      return res.status(400).json({
        success: false,
        message:
          "Vehicle, liters, cost and odometer reading are required.",
      });
    }

    // Vehicle Validation
    const vehicleExists = await Vehicle.findById(vehicle);

    if (!vehicleExists) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    // Trip Validation (Optional)
    if (trip) {
      const tripExists = await Trip.findById(trip);

      if (!tripExists) {
        return res.status(404).json({
          success: false,
          message: "Trip not found.",
        });
      }
    }

    // Odometer Validation
    if (odometerReading < vehicleExists.odometer) {
      return res.status(400).json({
        success: false,
        message:
          "Odometer reading cannot be less than current vehicle odometer.",
      });
    }

    const fuelLog = await FuelLog.create({
      vehicle,
      trip,
      liters,
      cost,
      fuelDate,
      fuelStation,
      odometerReading,
    });

    // Update Vehicle Odometer
    vehicleExists.odometer = odometerReading;
    await vehicleExists.save();

    res.status(201).json({
      success: true,
      message: "Fuel log created successfully.",
      fuelLog,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// GET ALL FUEL LOGS
// ======================================================

exports.getAllFuelLogs = async (req, res) => {

  try {

    const fuelLogs = await FuelLog.find()
      .populate(
        "vehicle",
        "registrationNumber vehicleName vehicleType"
      )
      .populate(
        "trip",
        "source destination status"
      )
      .sort({
        fuelDate: -1,
      });

    res.status(200).json({

      success: true,

      totalFuelLogs: fuelLogs.length,

      fuelLogs,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// ======================================================
// GET FUEL LOG BY ID
// ======================================================

exports.getFuelLogById = async (req, res) => {

  try {

    const fuelLog = await FuelLog.findById(req.params.id)
      .populate(
        "vehicle",
        "registrationNumber vehicleName vehicleType"
      )
      .populate(
        "trip",
        "source destination"
      );

    if (!fuelLog) {

      return res.status(404).json({

        success: false,

        message: "Fuel log not found.",

      });

    }

    res.status(200).json({

      success: true,

      fuelLog,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};
// ======================================================
// UPDATE FUEL LOG
// ======================================================

exports.updateFuelLog = async (req, res) => {
  try {
    const fuelLog = await FuelLog.findById(req.params.id);

    if (!fuelLog) {
      return res.status(404).json({
        success: false,
        message: "Fuel log not found.",
      });
    }

    const {
      liters,
      cost,
      fuelDate,
      fuelStation,
      odometerReading,
    } = req.body;

    // Vehicle Validation
    const vehicle = await Vehicle.findById(fuelLog.vehicle);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    // Odometer Validation
    if (
      odometerReading &&
      odometerReading < vehicle.odometer
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Odometer reading cannot be less than current vehicle odometer.",
      });
    }

    fuelLog.liters = liters ?? fuelLog.liters;
    fuelLog.cost = cost ?? fuelLog.cost;
    fuelLog.fuelDate = fuelDate || fuelLog.fuelDate;
    fuelLog.fuelStation =
      fuelStation || fuelLog.fuelStation;
    fuelLog.odometerReading =
      odometerReading ?? fuelLog.odometerReading;

    if (odometerReading) {
      vehicle.odometer = odometerReading;
      await vehicle.save();
    }

    await fuelLog.save();

    res.status(200).json({
      success: true,
      message: "Fuel log updated successfully.",
      fuelLog,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// ======================================================
// DELETE FUEL LOG
// ======================================================

exports.deleteFuelLog = async (req, res) => {

  try {

    const fuelLog = await FuelLog.findById(req.params.id);

    if (!fuelLog) {

      return res.status(404).json({
        success: false,
        message: "Fuel log not found.",
      });

    }

    await fuelLog.deleteOne();

    res.status(200).json({

      success: true,

      message: "Fuel log deleted successfully.",

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// ======================================================
// GET VEHICLE FUEL LOGS
// ======================================================

exports.getVehicleFuelLogs = async (req, res) => {

  try {

    const vehicle = await Vehicle.findById(req.params.vehicleId);

    if (!vehicle) {

      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });

    }

    const fuelLogs = await FuelLog.find({
      vehicle: req.params.vehicleId,
    }).sort({
      fuelDate: -1,
    });

    const totalFuel = fuelLogs.reduce(
      (sum, log) => sum + log.liters,
      0
    );

    const totalCost = fuelLogs.reduce(
      (sum, log) => sum + log.cost,
      0
    );

    res.status(200).json({

      success: true,

      vehicle: vehicle.vehicleName,

      totalLogs: fuelLogs.length,

      totalFuel,

      totalCost,

      fuelLogs,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// ======================================================
// GET TRIP FUEL LOGS
// ======================================================

exports.getTripFuelLogs = async (req, res) => {

  try {

    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {

      return res.status(404).json({
        success: false,
        message: "Trip not found.",
      });

    }

    const fuelLogs = await FuelLog.find({
      trip: req.params.tripId,
    }).populate(
      "vehicle",
      "registrationNumber vehicleName"
    );

    const totalFuel = fuelLogs.reduce(
      (sum, log) => sum + log.liters,
      0
    );

    const totalCost = fuelLogs.reduce(
      (sum, log) => sum + log.cost,
      0
    );

    res.status(200).json({

      success: true,

      tripId: trip._id,

      totalLogs: fuelLogs.length,

      totalFuel,

      totalCost,

      fuelLogs,

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};
// ======================================================
// FUEL ANALYTICS
// ======================================================

exports.fuelAnalytics = async (req, res) => {
  try {

    const fuelLogs = await FuelLog.find();

    const totalFuel = fuelLogs.reduce(
      (sum, log) => sum + log.liters,
      0
    );

    const totalCost = fuelLogs.reduce(
      (sum, log) => sum + log.cost,
      0
    );

    const averageFuelPrice =
      totalFuel === 0 ? 0 : totalCost / totalFuel;

    res.status(200).json({
      success: true,
      analytics: {
        totalLogs: fuelLogs.length,
        totalFuel,
        totalCost,
        averageFuelPrice: Number(
          averageFuelPrice.toFixed(2)
        ),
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
// MONTHLY FUEL REPORT
// ======================================================

exports.monthlyFuelReport = async (req, res) => {

  try {

    const report = await FuelLog.aggregate([
      {
        $group: {
          _id: {
            year: {
              $year: "$fuelDate",
            },
            month: {
              $month: "$fuelDate",
            },
          },
          totalFuel: {
            $sum: "$liters",
          },
          totalCost: {
            $sum: "$cost",
          },
          totalLogs: {
            $sum: 1,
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
// VEHICLE MILEAGE REPORT
// ======================================================

exports.vehicleMileageReport = async (req, res) => {

  try {

    const fuelLogs = await FuelLog.find({
      vehicle: req.params.vehicleId,
    }).sort({
      odometerReading: 1,
    });

    if (fuelLogs.length < 2) {

      return res.status(400).json({

        success: false,

        message:
          "At least two fuel logs are required to calculate mileage.",

      });

    }

    const distanceTravelled =
      fuelLogs[fuelLogs.length - 1].odometerReading -
      fuelLogs[0].odometerReading;

    const totalFuel = fuelLogs.reduce(
      (sum, log) => sum + log.liters,
      0
    );

    const mileage =
      totalFuel === 0
        ? 0
        : distanceTravelled / totalFuel;

    res.status(200).json({

      success: true,

      vehicleId: req.params.vehicleId,

      distanceTravelled,

      totalFuel,

      mileage: Number(
        mileage.toFixed(2)
      ),

    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// ======================================================
// FUEL COST SUMMARY
// ======================================================

exports.fuelCostSummary = async (req, res) => {

  try {

    const summary = await FuelLog.aggregate([
      {
        $group: {
          _id: "$vehicle",
          totalFuel: {
            $sum: "$liters",
          },
          totalCost: {
            $sum: "$cost",
          },
          totalLogs: {
            $sum: 1,
          },
        },
      },
      {
        $lookup: {
          from: "vehicles",
          localField: "_id",
          foreignField: "_id",
          as: "vehicle",
        },
      },
      {
        $unwind: "$vehicle",
      },
      {
        $project: {
          vehicleName: "$vehicle.vehicleName",
          registrationNumber:
            "$vehicle.registrationNumber",
          totalFuel: 1,
          totalCost: 1,
          totalLogs: 1,
        },
      },
      {
        $sort: {
          totalCost: -1,
        },
      },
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