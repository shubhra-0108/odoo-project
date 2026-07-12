const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");

const app = require("./app");

// ================= DATABASE =================

connectDB();

// ================= SERVER =================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(`
==========================================
🚀 TransitOps Backend Started Successfully
==========================================
🌐 Port : ${PORT}
📦 Environment : ${process.env.NODE_ENV}
==========================================
`);

});