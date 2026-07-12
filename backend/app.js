const express = require("express");
const cors = require("cors");

const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// ================= ROUTES =================

const authRoutes = require("./routes/authRoutes");
const driverRoutes = require("./routes/driverRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");
const tripRoutes = require("./routes/tripRoutes");
const orderRoutes = require("./routes/orderRoute");
const maintenanceRoutes = require("./routes/maintenanceRoute");
const expenseRoutes = require("./routes/expenseRoutes");
const fuelLogRoutes = require("./routes/fuelLogRoute");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// ================= MIDDLEWARE =================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// ================= HOME =================

app.get("/", (req, res) => {

    res.status(200).json({

        success: true,

        message: "🚚 TransitOps Fleet Management API",

        version: "1.0.0",

    });

});

// ================= API ROUTES =================

app.use("/api/auth", authRoutes);

app.use("/api/drivers", driverRoutes);

app.use("/api/vehicles", vehicleRoutes);

app.use("/api/trips", tripRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/maintenance", maintenanceRoutes);

app.use("/api/expenses", expenseRoutes);

app.use("/api/fuel", fuelLogRoutes);

app.use("/api/dashboard", dashboardRoutes);

// ================= ERROR HANDLING =================

app.use(notFound);

app.use(errorHandler);

module.exports = app;