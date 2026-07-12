const Trip = require("../models/Trip");
const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver");


// ======================================================
// CREATE TRIP
// ======================================================

exports.createTrip = async (req, res) => {

    try {

        const {

            source,
            destination,
            vehicle,
            driver,
            cargoWeight,
            plannedDistance,
            revenue = 0

        } = req.body;

        if (
            !source ||
            !destination ||
            !vehicle ||
            !driver ||
            !cargoWeight ||
            !plannedDistance
        ) {

            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });

        }

        const selectedVehicle = await Vehicle.findById(vehicle);

        if (!selectedVehicle) {

            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });

        }

        if (selectedVehicle.status !== "Available") {

            return res.status(400).json({
                success: false,
                message: "Vehicle not available"
            });

        }

        if (selectedVehicle.status === "Retired") {

            return res.status(400).json({
                success: false,
                message: "Vehicle retired"
            });

        }

        if (selectedVehicle.status === "In Shop") {

            return res.status(400).json({
                success: false,
                message: "Vehicle under maintenance"
            });

        }

        if (cargoWeight > selectedVehicle.maxLoadCapacity) {

            return res.status(400).json({

                success: false,

                message:
                    "Cargo exceeds vehicle capacity"

            });

        }

        const selectedDriver = await Driver.findById(driver);

        if (!selectedDriver) {

            return res.status(404).json({

                success: false,

                message: "Driver not found"

            });

        }

        if (selectedDriver.status !== "Available") {

            return res.status(400).json({

                success: false,

                message: "Driver unavailable"

            });

        }

        if (
            selectedDriver.licenseExpiryDate <
            new Date()
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Driver license expired"

            });

        }

        const trip = await Trip.create({

            vehicle,

            driver,

            source,

            destination,

            cargoWeight,

            plannedDistance,

            revenue,

            status: "Dispatched",

            dispatchTime: new Date(),

            startOdometer:
                selectedVehicle.odometer

        });

        selectedVehicle.status = "On Trip";

        selectedDriver.status = "On Trip";

        await selectedVehicle.save();

        await selectedDriver.save();

        res.status(201).json({

            success: true,

            message:
                "Trip dispatched successfully",

            trip

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

};


// ======================================================
// SMART AUTO ASSIGN
// ======================================================

exports.smartAssignTrip = async (req, res) => {

    try {

        const {

            source,

            destination,

            cargoWeight,

            plannedDistance,

            revenue = 0

        } = req.body;

        if (

            !source ||

            !destination ||

            !cargoWeight ||

            !plannedDistance

        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please provide complete trip details"

            });

        }

        const vehicle =
            await Vehicle.findOne({

                status: "Available",

                maxLoadCapacity: {

                    $gte: cargoWeight

                }

            })

                .sort({

                    maxLoadCapacity: 1,

                    odometer: 1

                });

        if (!vehicle) {

            return res.status(404).json({

                success: false,

                message:
                    "No suitable vehicle found"

            });

        }

        const driver =
            await Driver.findOne({

                status: "Available",

                licenseExpiryDate: {

                    $gte: new Date()

                }

            })

                .sort({

                    safetyScore: -1

                });

        if (!driver) {

            return res.status(404).json({

                success: false,

                message:
                    "No suitable driver available"

            });

        }

        const trip = await Trip.create({

            vehicle: vehicle._id,

            driver: driver._id,

            source,

            destination,

            cargoWeight,

            plannedDistance,

            revenue,

            dispatchTime: new Date(),

            startOdometer:
                vehicle.odometer,

            status: "Dispatched"

        });

        vehicle.status = "On Trip";

        driver.status = "On Trip";

        await vehicle.save();

        await driver.save();

        res.status(201).json({

            success: true,

            message:
                "Smart Trip Assigned",

            assignmentReason: {

                vehicle:
                    "Smallest suitable capacity",

                driver:
                    "Highest safety score"

            },

            trip,

            vehicle,

            driver

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

};


// ======================================================
// GET ALL TRIPS
// ======================================================

exports.getTrips = async (req, res) => {

    try {

        const trips = await Trip.find()

            .populate("vehicle")

            .populate({

                path: "driver",

                populate: {

                    path: "user",

                    select: "name email"

                }

            })

            .sort({

                createdAt: -1

            });

        res.status(200).json({

            success: true,

            count: trips.length,

            trips

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

};


// ======================================================
// GET SINGLE TRIP
// ======================================================

exports.getTripById = async (req, res) => {

    try {

        const trip =
            await Trip.findById(req.params.id)

                .populate("vehicle")

                .populate({

                    path: "driver",

                    populate: {

                        path: "user",

                        select: "name email"

                    }

                });

        if (!trip) {

            return res.status(404).json({

                success: false,

                message: "Trip not found"

            });

        }

        res.status(200).json({

            success: true,

            trip

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

};


// ======================================================
// COMPLETE TRIP
// ======================================================

exports.completeTrip = async (req, res) => {
  try {
    const {
      actualDistance,
      fuelUsed,
      fuelCost = 0,
      maintenanceCost = 0,
      endOdometer,
      isSafe = true,
      remarks = "",
    } = req.body;

    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    if (trip.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Trip already completed",
      });
    }

    const vehicle = await Vehicle.findById(trip.vehicle);
    const driver = await Driver.findById(trip.driver);

    if (!vehicle || !driver) {
      return res.status(404).json({
        success: false,
        message: "Vehicle or Driver not found",
      });
    }

    if (endOdometer < vehicle.odometer) {
      return res.status(400).json({
        success: false,
        message: "Invalid odometer reading",
      });
    }

    trip.actualDistance = actualDistance;
    trip.fuelUsed = fuelUsed;
    trip.fuelCost = fuelCost;
    trip.maintenanceCost = maintenanceCost;
    trip.operationalCost = fuelCost + maintenanceCost;
    trip.endOdometer = endOdometer;
    trip.isSafe = isSafe;
    trip.remarks = remarks;
    trip.status = "Completed";
    trip.completionTime = new Date();

    if (fuelUsed > 0) {
      trip.fuelEfficiency = actualDistance / fuelUsed;
    }

    vehicle.status = "Available";
    vehicle.odometer = endOdometer;

    vehicle.totalTrips += 1;
    vehicle.totalDistance += actualDistance;
    vehicle.totalFuelConsumed += fuelUsed;
    vehicle.totalFuelCost += fuelCost;
    vehicle.totalMaintenanceCost += maintenanceCost;
    vehicle.totalRevenue += trip.revenue;

    if (vehicle.totalFuelConsumed > 0) {
      vehicle.averageFuelEfficiency =
        vehicle.totalDistance / vehicle.totalFuelConsumed;
    }

    driver.status = "Available";
    driver.totalTrips += 1;
    driver.successfulTrips += 1;
    driver.totalDistance += actualDistance;

    if (isSafe) {
      driver.safetyScore = Math.min(100, driver.safetyScore + 5);
    } else {
      driver.safetyScore = Math.max(0, driver.safetyScore - 10);
    }

    await trip.save();
    await vehicle.save();
    await driver.save();

    res.status(200).json({
      success: true,
      message: "Trip completed successfully",
      trip,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// CANCEL TRIP
// ======================================================

exports.cancelTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    if (trip.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Completed trip cannot be cancelled",
      });
    }

    const vehicle = await Vehicle.findById(trip.vehicle);
    const driver = await Driver.findById(trip.driver);

    trip.status = "Cancelled";

    if (vehicle) vehicle.status = "Available";
    if (driver) driver.status = "Available";

    await trip.save();

    if (vehicle) await vehicle.save();
    if (driver) await driver.save();

    res.status(200).json({
      success: true,
      message: "Trip cancelled successfully",
      trip,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// UPDATE TRIP
// ======================================================

exports.updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    if (trip.status !== "Draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft trips can be updated",
      });
    }

    Object.assign(trip, req.body);

    await trip.save();

    res.status(200).json({
      success: true,
      message: "Trip updated successfully",
      trip,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// DELETE TRIP
// ======================================================

exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    if (trip.status === "Dispatched") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete dispatched trip",
      });
    }

    await trip.deleteOne();

    res.status(200).json({
      success: true,
      message: "Trip deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// DASHBOARD
// ======================================================

exports.dashboard = async (req, res) => {
  try {
    const activeVehicles = await Vehicle.countDocuments({
      status: "On Trip",
    });

    const availableVehicles = await Vehicle.countDocuments({
      status: "Available",
    });

    const maintenanceVehicles = await Vehicle.countDocuments({
      status: "In Shop",
    });

    const activeTrips = await Trip.countDocuments({
      status: "Dispatched",
    });

    const completedTrips = await Trip.countDocuments({
      status: "Completed",
    });

    const availableDrivers = await Driver.countDocuments({
      status: "Available",
    });

    const onTripDrivers = await Driver.countDocuments({
      status: "On Trip",
    });

    const totalVehicles =
      await Vehicle.countDocuments();

    const fleetUtilization =
      totalVehicles === 0
        ? 0
        : (
            (activeVehicles / totalVehicles) *
            100
          ).toFixed(2);

    res.status(200).json({
      success: true,
      dashboard: {
        activeVehicles,
        availableVehicles,
        maintenanceVehicles,
        activeTrips,
        completedTrips,
        availableDrivers,
        onTripDrivers,
        fleetUtilization,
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
// REPORTS & ANALYTICS
// ======================================================

exports.reports = async (req, res) => {
  try {
    const trips = await Trip.find();

    const totalRevenue = trips.reduce(
      (sum, trip) => sum + trip.revenue,
      0
    );

    const totalFuelCost = trips.reduce(
      (sum, trip) => sum + trip.fuelCost,
      0
    );

    const totalMaintenanceCost = trips.reduce(
      (sum, trip) => sum + trip.maintenanceCost,
      0
    );

    const operationalCost =
      totalFuelCost + totalMaintenanceCost;

    const totalProfit =
      totalRevenue - operationalCost;

    const averageFuelEfficiency =
      trips.length === 0
        ? 0
        : (
            trips.reduce(
              (sum, trip) =>
                sum + trip.fuelEfficiency,
              0
            ) / trips.length
          ).toFixed(2);

    res.status(200).json({
      success: true,
      analytics: {
        totalTrips: trips.length,
        totalRevenue,
        totalFuelCost,
        totalMaintenanceCost,
        operationalCost,
        totalProfit,
        averageFuelEfficiency,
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
// GET ALL TRIPS (alias for getTrips)
// ======================================================

exports.getAllTrips = exports.getTrips;

// ======================================================
// GET ACTIVE TRIPS
// ======================================================

exports.getActiveTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ status: "Dispatched" })
      .populate("vehicle")
      .populate("driver")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: trips.length,
      trips,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// GET COMPLETED TRIPS
// ======================================================

exports.getCompletedTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ status: "Completed" })
      .populate("vehicle")
      .populate("driver")
      .sort({ completionTime: -1 });

    res.status(200).json({
      success: true,
      count: trips.length,
      trips,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// GET TRIP ANALYTICS
// ======================================================

exports.getTripAnalytics = async (req, res) => {
  try {
    const trips = await Trip.find();

    const totalTrips = trips.length;
    const completedTrips = trips.filter(t => t.status === "Completed").length;
    const activeTrips = trips.filter(t => t.status === "Dispatched").length;
    const cancelledTrips = trips.filter(t => t.status === "Cancelled").length;

    const totalDistance = trips.reduce(
      (sum, trip) => sum + (trip.actualDistance || 0),
      0
    );

    const totalRevenue = trips.reduce(
      (sum, trip) => sum + (trip.revenue || 0),
      0
    );

    res.status(200).json({
      success: true,
      analytics: {
        totalTrips,
        completedTrips,
        activeTrips,
        cancelledTrips,
        totalDistance,
        totalRevenue,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};