const express = require("express");
const router = express.Router();
const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver");
const Trip = require("../models/Trip");

const tripController = require("../controllers/tripController");


// ✅ CREATE TRIP
router.post("/create", tripController.createTrip);

// ✅ COMPLETE TRIP
router.post("/complete/:id", tripController.completeTrip);

// SMART DISPATCH
router.post("/dispatch", async (req,res)=>{
    try {
        const { 
            vehicleId, 
            driverId, 
            cargoWeight,
            source,
            destination,
            plannedDistance
        } = req.body;

        const vehicle = await Vehicle.findById(vehicleId);
        const driver = await Driver.findById(driverId);

        // 🚨 RULES
        if(vehicle.status !== "Available"){
            return res.status(400).json({msg: "Vehicle not available"});
        }

        if(driver.status !== "Available"){
            return res.status(400).json({msg: "Driver not available"});
        }

        if(new Date(driver.licenseExpiry) < new Date()){
            return res.status(400).json({msg: "License expired"});
        }

        if(cargoWeight > vehicle.maxLoadCapacity){
            return res.status(400).json({msg: "Overload!"});
        }

        // ✅ CREATE TRIP (FIXED)
        const trip = await Trip.create({
            vehicle: vehicleId,
            driver: driverId,
            cargoWeight,
            source,
            destination,
            plannedDistance,
            status: "Dispatched"
        });

        // 🔄 UPDATE STATUS
        vehicle.status = "On Trip";
        driver.status = "On Trip";

        await vehicle.save();
        await driver.save();

        res.json(trip);

    } catch(err){
        res.status(500).json(err);
    }
});

module.exports = router;