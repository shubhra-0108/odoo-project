const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  changePassword,
  logoutUser,
  getAllUsers,
  getUserById,
  deleteUser,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// ======================================================
// PUBLIC ROUTES
// ======================================================

// Register User
router.post("/register", registerUser);

// Login User
router.post("/login", loginUser);

// ======================================================
// PROTECTED ROUTES
// ======================================================

// Current Logged In User
router.get("/me", protect, getCurrentUser);

// Update Profile
router.put("/profile", protect, updateProfile);

// Change Password
router.put("/change-password", protect, changePassword);

// Logout
router.post("/logout", protect, logoutUser);

// ======================================================
// ADMIN ROUTES
// ======================================================

// Get All Users
router.get(
  "/users",
  protect,
  authorize("Admin"),
  getAllUsers
);

// Get Single User
router.get(
  "/users/:id",
  protect,
  authorize("Admin"),
  getUserById
);

// Delete User
router.delete(
  "/users/:id",
  protect,
  authorize("Admin"),
  deleteUser
);

module.exports = router;